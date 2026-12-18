package com.lenshub.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.lenshub.dto.CreateRentalRequest;
import com.lenshub.dto.ExtendRentalRequest;
import com.lenshub.dto.ExtendRentalResponse;
import com.lenshub.dto.ReturnRentalRequest;
import com.lenshub.dto.ReturnsReportResponse;
import com.lenshub.exception.ApiException;
import com.lenshub.model.Device;
import com.lenshub.model.DeviceCategory;
import com.lenshub.model.Rental;
import com.lenshub.model.RentalExtension;
import com.lenshub.model.RentalStatus;
import com.lenshub.repository.DeviceRepository;
import com.lenshub.repository.RentalExtensionRepository;
import com.lenshub.repository.RentalRepository;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RentalService {
  public static final int MAX_RENTAL_DAYS = 14;
  public static final int MAX_EXTENSION_COUNT = 2;
  public static final int MAX_EXTENSION_DAYS = 7;
  private static final List<RentalStatus> ACTIVE_STATUSES = List.of(RentalStatus.RESERVED, RentalStatus.PICKED_UP);

  private final RentalRepository rentalRepository;
  private final DeviceRepository deviceRepository;
  private final RentalExtensionRepository rentalExtensionRepository;
  private final String configuredToday;

  public RentalService(
      RentalRepository rentalRepository,
      DeviceRepository deviceRepository,
      RentalExtensionRepository rentalExtensionRepository,
      @Value("${lenshub.today:2026-12-21}") String configuredToday) {
    this.rentalRepository = rentalRepository;
    this.deviceRepository = deviceRepository;
    this.rentalExtensionRepository = rentalExtensionRepository;
    this.configuredToday = configuredToday;
  }

  public LocalDate getToday() {
    return LocalDate.parse(configuredToday);
  }

  public LocalDate parseStrictDate(String rawDate, String fieldName) {
    if (rawDate == null || !rawDate.matches("^\\d{4}-\\d{2}-\\d{2}$")) {
      throw new ApiException(HttpStatus.BAD_REQUEST, fieldName + " must be a valid YYYY-MM-DD date");
    }
    try {
      return LocalDate.parse(rawDate);
    } catch (DateTimeParseException ex) {
      throw new ApiException(HttpStatus.BAD_REQUEST, fieldName + " is not a valid calendar date");
    }
  }

  /** Both periods include their first and last day. */
  public static boolean periodsOverlap(LocalDate startA, LocalDate endA, LocalDate startB, LocalDate endB) {
    return !startA.isAfter(endB) && !startB.isAfter(endA);
  }

  public List<Device> listDevices() {
    return deviceRepository.findAllByOrderByIdAsc();
  }

  public List<Rental> listRentals(String statusFilter, String dateFilter, String categoryFilter) {
    RentalStatus status = null;
    if (statusFilter != null && !statusFilter.isEmpty()) {
      try {
        status = RentalStatus.valueOf(statusFilter);
      } catch (IllegalArgumentException ex) {
        throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid status filter");
      }
    }
    DeviceCategory category = null;
    if (categoryFilter != null && !categoryFilter.isEmpty()) {
      try {
        category = DeviceCategory.valueOf(categoryFilter);
      } catch (IllegalArgumentException ex) {
        throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid category filter");
      }
    }
    LocalDate targetDate = null;
    if (dateFilter != null && !dateFilter.isEmpty()) {
      targetDate = parseStrictDate(dateFilter, "date");
    }

    List<Rental> rentals = rentalRepository.findAllByOrderByIdAsc();
    if (status != null) {
      final RentalStatus targetStatus = status;
      rentals = rentals.stream().filter(r -> r.getStatus() == targetStatus).toList();
    }
    if (targetDate != null) {
      final LocalDate filterDate = targetDate;
      rentals = rentals.stream()
          .filter(r -> periodsOverlap(r.getStartDate(), r.getEndDate(), filterDate, filterDate))
          .toList();
    }
    if (category != null) {
      final DeviceCategory targetCategory = category;
      rentals = rentals.stream()
          .filter(r -> r.getDevice() != null && r.getDevice().getCategory() == targetCategory)
          .toList();
    }
    return rentals;
  }

  private boolean hasConflict(Long deviceId, LocalDate start, LocalDate end, Long excludeRentalId) {
    return rentalRepository.findByDeviceIdAndStatusIn(deviceId, ACTIVE_STATUSES).stream()
        .filter(other -> excludeRentalId == null || !other.getId().equals(excludeRentalId))
        .anyMatch(other -> periodsOverlap(start, end, other.getStartDate(), other.getEndDate()));
  }

  public Rental createRental(CreateRentalRequest request) {
    if (request == null || request.getCustomerName() == null || request.getCustomerName().isBlank()) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "customerName is required");
    }
    if (request.getDeviceId() == null) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "deviceId is required");
    }
    Device device = deviceRepository.findById(request.getDeviceId())
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Device not found"));
    LocalDate startDate = parseStrictDate(request.getStartDate(), "startDate");
    LocalDate endDate = parseStrictDate(request.getEndDate(), "endDate");
    if (startDate.isBefore(getToday())) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "startDate cannot be in the past");
    }
    if (endDate.isBefore(startDate)) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "endDate cannot be before startDate");
    }
    long days = ChronoUnit.DAYS.between(startDate, endDate) + 1;
    if (days > MAX_RENTAL_DAYS) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "A rental lasts at most 14 days");
    }
    if (hasConflict(device.getId(), startDate, endDate, null)) {
      throw new ApiException(HttpStatus.CONFLICT, "Device is already rented in this period");
    }

    Rental rental = new Rental();
    rental.setDevice(device);
    rental.setCustomerName(request.getCustomerName().trim());
    rental.setStartDate(startDate);
    rental.setEndDate(endDate);
    rental.setRentalFee((int) days * device.getDailyRate());
    rental.setDeposit(device.getDeposit());
    rental.setStatus(RentalStatus.RESERVED);
    return rentalRepository.save(rental);
  }

  public Rental pickupRental(Long id) {
    Rental rental = rentalRepository.findById(id)
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Rental not found"));
    if (rental.getStatus() != RentalStatus.RESERVED) {
      throw new ApiException(HttpStatus.CONFLICT, "Only RESERVED rentals can be picked up");
    }
    LocalDate today = getToday();
    if (today.isBefore(rental.getStartDate()) || today.isAfter(rental.getEndDate())) {
      throw new ApiException(HttpStatus.CONFLICT, "Rental can only be picked up during its rental period");
    }
    rental.setStatus(RentalStatus.PICKED_UP);
    return rentalRepository.save(rental);
  }

  public List<RentalExtension> getRentalExtensions(Long id) {
    if (!rentalRepository.existsById(id)) {
      throw new ApiException(HttpStatus.NOT_FOUND, "Rental not found");
    }
    return rentalExtensionRepository.findByRentalIdOrderByIdAsc(id);
  }

  @Transactional
  public ExtendRentalResponse extendRental(Long id, ExtendRentalRequest request) {
    Rental rental = rentalRepository.findById(id)
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Rental not found"));
    if (!ACTIVE_STATUSES.contains(rental.getStatus())) {
      throw new ApiException(HttpStatus.CONFLICT, "Only RESERVED or PICKED_UP rentals can be extended");
    }
    LocalDate today = getToday();
    LocalDate oldEndDate = rental.getEndDate();
    if (oldEndDate.isBefore(today)) {
      throw new ApiException(HttpStatus.CONFLICT, "Expired rental cannot be extended");
    }
    if (rental.getExtensionCount() >= MAX_EXTENSION_COUNT) {
      throw new ApiException(HttpStatus.CONFLICT, "Rental has reached maximum extensions");
    }
    if (request == null || !(request.getNewEndDate() instanceof String rawNewEndDate)) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "newEndDate must be a valid YYYY-MM-DD string");
    }
    LocalDate newEndDate = parseStrictDate(rawNewEndDate, "newEndDate");
    if (!newEndDate.isAfter(oldEndDate)) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "newEndDate must be after current endDate");
    }
    long addedDaysLong = ChronoUnit.DAYS.between(oldEndDate, newEndDate);
    if (addedDaysLong > MAX_EXTENSION_DAYS) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Extension cannot exceed 7 days");
    }
    if (hasConflict(rental.getDevice().getId(), oldEndDate.plusDays(1), newEndDate, rental.getId())) {
      throw new ApiException(HttpStatus.CONFLICT, "Device is already rented in the extended period");
    }

    int addedDays = (int) addedDaysLong;
    int dailyRate = rental.getDevice().getDailyRate();
    int discountedRate = (int) Math.round(dailyRate * 0.8);
    int fee = Math.min(addedDays, 3) * dailyRate + Math.max(addedDays - 3, 0) * discountedRate;

    rental.setEndDate(newEndDate);
    rental.setExtensionCount(rental.getExtensionCount() + 1);
    rental.setExtensionFee(rental.getExtensionFee() + fee);
    Rental savedRental = rentalRepository.save(rental);

    RentalExtension extension = new RentalExtension();
    extension.setRentalId(savedRental.getId());
    extension.setOldEndDate(oldEndDate);
    extension.setNewEndDate(newEndDate);
    extension.setAddedDays(addedDays);
    extension.setFee(fee);
    extension.setPerformedDate(today);
    rentalExtensionRepository.save(extension);

    List<RentalExtension> history = rentalExtensionRepository.findByRentalIdOrderByIdAsc(savedRental.getId());
    return new ExtendRentalResponse(savedRental, fee, history);
  }

  private int parseDamageFee(ReturnRentalRequest request) {
    if (request == null || request.getDamageFee() == null || request.getDamageFee().isNull()) {
      return 0;
    }
    JsonNode node = request.getDamageFee();
    if (!node.isIntegralNumber() || !node.canConvertToInt()) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "damageFee must be a non-negative integer");
    }
    int fee = node.intValue();
    if (fee < 0) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "damageFee must be >= 0");
    }
    return fee;
  }

  public Rental returnRental(Long id, ReturnRentalRequest request) {
    Rental rental = rentalRepository.findById(id)
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Rental not found"));
    if (rental.getStatus() != RentalStatus.PICKED_UP) {
      throw new ApiException(HttpStatus.CONFLICT, "Only PICKED_UP rentals can be returned");
    }
    int damageFee = parseDamageFee(request);

    LocalDate today = getToday();
    long lateDays = Math.max(0L, ChronoUnit.DAYS.between(rental.getEndDate(), today));
    int dailyRate = rental.getDevice().getDailyRate();
    long halfRate = Math.round(dailyRate * 0.5);
    long rawLateFee = Math.min(lateDays, 2L) * halfRate + Math.max(lateDays - 2L, 0L) * dailyRate;
    int lateFee = (int) Math.min(rawLateFee, (long) rental.getDeposit());

    long total = (long) lateFee + damageFee;
    int refundAmount = (int) Math.max(0L, (long) rental.getDeposit() - total);
    int extraCharge = (int) Math.max(0L, total - rental.getDeposit());

    rental.setLateFee(lateFee);
    rental.setDamageFee(damageFee);
    rental.setRefundAmount(refundAmount);
    rental.setExtraCharge(extraCharge);
    rental.setStatus(RentalStatus.RETURNED);
    rental.setReturnedDate(today);
    return rentalRepository.save(rental);
  }

  public ReturnsReportResponse getReturnsReport(String rawFrom, String rawTo) {
    LocalDate fromDate = parseStrictDate(rawFrom, "from");
    LocalDate toDate = parseStrictDate(rawTo, "to");
    if (fromDate.isAfter(toDate)) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "from cannot be after to");
    }

    List<Rental> matched = rentalRepository.findAllByOrderByIdAsc().stream()
        .filter(r -> r.getStatus() == RentalStatus.RETURNED
            && r.getReturnedDate() != null
            && periodsOverlap(fromDate, toDate, r.getReturnedDate(), r.getReturnedDate()))
        .toList();

    int returnedCount = matched.size();
    int lateCount = (int) matched.stream()
        .filter(r -> r.getReturnedDate().isAfter(r.getEndDate()))
        .count();
    int lateRate = returnedCount == 0 ? 0 : (int) Math.round((lateCount * 100.0) / returnedCount);
    long revenue = matched.stream()
        .mapToLong(r -> (long) r.getRentalFee() + r.getExtensionFee() + r.getLateFee() + r.getDamageFee())
        .sum();

    return new ReturnsReportResponse(returnedCount, lateCount, lateRate, revenue);
  }
}

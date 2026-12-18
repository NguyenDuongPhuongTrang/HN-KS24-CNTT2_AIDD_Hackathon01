package com.lenshub.dto;

public class ReturnsReportResponse {
  private final int returnedCount;
  private final int lateCount;
  private final int lateRate;
  private final long revenue;

  public ReturnsReportResponse(int returnedCount, int lateCount, int lateRate, long revenue) {
    this.returnedCount = returnedCount;
    this.lateCount = lateCount;
    this.lateRate = lateRate;
    this.revenue = revenue;
  }

  public int getReturnedCount() { return returnedCount; }
  public int getLateCount() { return lateCount; }
  public int getLateRate() { return lateRate; }
  public long getRevenue() { return revenue; }
}

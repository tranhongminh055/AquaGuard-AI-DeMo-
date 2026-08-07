package com.aquaguard.dto;

public class DashboardResponse {
    private SensorData sensorData;
    private AIAnalysisResult aiAnalysis;

    public DashboardResponse() {}

    public DashboardResponse(SensorData sensorData, AIAnalysisResult aiAnalysis) {
        this.sensorData = sensorData;
        this.aiAnalysis = aiAnalysis;
    }

    public SensorData getSensorData() { return sensorData; }
    public void setSensorData(SensorData sensorData) { this.sensorData = sensorData; }

    public AIAnalysisResult getAiAnalysis() { return aiAnalysis; }
    public void setAiAnalysis(AIAnalysisResult aiAnalysis) { this.aiAnalysis = aiAnalysis; }
}

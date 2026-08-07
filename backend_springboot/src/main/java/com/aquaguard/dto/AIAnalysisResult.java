package com.aquaguard.dto;

import java.util.List;

public class AIAnalysisResult {
    private String risk_level;
    private String explanation;
    private String forecast_30m;
    private String recommendation;
    private double confidence_score;
    private List<String> key_risk_drivers;

    public AIAnalysisResult() {}

    public String getRisk_level() { return risk_level; }
    public void setRisk_level(String risk_level) { this.risk_level = risk_level; }

    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }

    public String getForecast_30m() { return forecast_30m; }
    public void setForecast_30m(String forecast_30m) { this.forecast_30m = forecast_30m; }

    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }

    public double getConfidence_score() { return confidence_score; }
    public void setConfidence_score(double confidence_score) { this.confidence_score = confidence_score; }

    public List<String> getKey_risk_drivers() { return key_risk_drivers; }
    public void setKey_risk_drivers(List<String> key_risk_drivers) { this.key_risk_drivers = key_risk_drivers; }
}

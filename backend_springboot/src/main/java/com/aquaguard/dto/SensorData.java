package com.aquaguard.dto;

public class SensorData {
    private double temperature;
    private double ph;
    private double turbidity;
    private double ec;
    private double water_level;
    private double nh3;
    private double no2;

    public SensorData() {}

    public SensorData(double temperature, double ph, double turbidity, double ec, double water_level, double nh3, double no2) {
        this.temperature = temperature;
        this.ph = ph;
        this.turbidity = turbidity;
        this.ec = ec;
        this.water_level = water_level;
        this.nh3 = nh3;
        this.no2 = no2;
    }

    public double getTemperature() { return temperature; }
    public void setTemperature(double temperature) { this.temperature = temperature; }

    public double getPh() { return ph; }
    public void setPh(double ph) { this.ph = ph; }

    public double getTurbidity() { return turbidity; }
    public void setTurbidity(double turbidity) { this.turbidity = turbidity; }

    public double getEc() { return ec; }
    public void setEc(double ec) { this.ec = ec; }

    public double getWater_level() { return water_level; }
    public void setWater_level(double water_level) { this.water_level = water_level; }

    public double getNh3() { return nh3; }
    public void setNh3(double nh3) { this.nh3 = nh3; }

    public double getNo2() { return no2; }
    public void setNo2(double no2) { this.no2 = no2; }
}

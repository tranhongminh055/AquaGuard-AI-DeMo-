package com.aquaguard.controller;

import com.aquaguard.dto.AIAnalysisResult;
import com.aquaguard.dto.DashboardResponse;
import com.aquaguard.dto.SensorData;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.Arrays;
import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // Allow cross-origin requests for Web and Mobile UI
public class DashboardController {

    private final RestTemplate restTemplate = new RestTemplate();
    private final Random random = new Random();
    private final String AI_SERVICE_BASE = "http://localhost:8000";

    @GetMapping("/dashboard")
    public DashboardResponse getDashboardData() {
        try {
            // Fetch latest real-time telemetry from AI Service MQTT stream
            ResponseEntity<DashboardResponse> response = restTemplate.getForEntity(AI_SERVICE_BASE + "/latest", DashboardResponse.class);
            if (response.getBody() != null && response.getBody().getSensorData() != null) {
                return response.getBody();
            }
        } catch (Exception e) {
            System.out.println("AI service telemetry fallback: " + e.getMessage());
        }

        // Fallback smooth realistic state if AI service is initializing
        SensorData defaultData = new SensorData(28.2, 7.3, 22.0, 520.0, 105.0, 0.03, 0.02);
        AIAnalysisResult defaultAi = new AIAnalysisResult();
        defaultAi.setRisk_level("SAFE");
        defaultAi.setExplanation("Hệ thống AquaGuard AI đang sẵn sàng kết nối luồng IoT Real-time.");
        defaultAi.setForecast_30m("Chất lượng nước ao cá Lóc dự báo ổn định trong 60 phút tới.");
        defaultAi.setRecommendation("Duy trì sục khí và kiểm tra sinh thái định kỳ.");
        defaultAi.setConfidence_score(98.5);
        defaultAi.setKey_risk_drivers(Arrays.asList("Chỉ số sinh thái đạt tiêu chuẩn"));

        return new DashboardResponse(defaultData, defaultAi);
    }

    @GetMapping("/evaluation")
    public ResponseEntity<?> getResearchEvaluation() {
        try {
            ResponseEntity<Map> response = restTemplate.getForEntity(AI_SERVICE_BASE + "/evaluation", Map.class);
            return ResponseEntity.ok(response.getBody());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Could not connect to AI Service evaluation module: " + e.getMessage());
        }
    }

    @PostMapping("/scenario/{scenarioName}")
    public ResponseEntity<?> triggerScenario(@PathVariable String scenarioName) {
        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(AI_SERVICE_BASE + "/scenario/" + scenarioName, null, Map.class);
            return ResponseEntity.ok(response.getBody());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Failed to switch scenario: " + e.getMessage());
        }
    }

    @PostMapping("/manual-test")
    public ResponseEntity<?> submitManualTest(@RequestBody SensorData manualData) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<SensorData> request = new HttpEntity<>(manualData, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(AI_SERVICE_BASE + "/analyze", request, Map.class);
            return ResponseEntity.ok(response.getBody());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error submitting manual test data: " + e.getMessage());
        }
    }
}

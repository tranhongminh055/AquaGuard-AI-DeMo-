package com.aquaguard;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootApplication
@RestController
public class AquaGuardApplication {

	public static void main(String[] args) {
		SpringApplication.run(AquaGuardApplication.class, args);
	}

	@GetMapping("/")
	public String home() {
		return "AquaGuard Spring Boot Backend is running!";
	}
}

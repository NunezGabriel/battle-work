package com.battlework.metrics;

import com.battlework.user.CurrentUserId;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/metrics")
public class MetricsController {

	private final MetricsService metrics;

	public MetricsController(MetricsService metrics) {
		this.metrics = metrics;
	}

	@GetMapping
	public MetricsResponse get(@CurrentUserId Long userId) {
		return metrics.forUser(userId);
	}
}

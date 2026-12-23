package com.battlework.config;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("battlework.jwt")
public record JwtProperties(String secret, Duration duration) {
}

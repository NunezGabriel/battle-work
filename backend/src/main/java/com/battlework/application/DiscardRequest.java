package com.battlework.application;

import java.time.LocalDate;

import jakarta.validation.constraints.NotNull;

public record DiscardRequest(@NotNull(message = "Indica la fecha.") LocalDate discardedOn) {
}

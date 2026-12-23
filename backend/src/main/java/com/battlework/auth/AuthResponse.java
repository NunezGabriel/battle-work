package com.battlework.auth;

import com.battlework.user.ProfileResponse;

public record AuthResponse(String token, ProfileResponse user) {
}

package com.battlework.user;

public record ProfileResponse(String name, String email, String targetRole, String location, String linkedinUrl,
		String portfolioUrl, String about) {

	public static ProfileResponse from(User user) {
		return new ProfileResponse(user.getName(), user.getEmail(), user.getTargetRole(), user.getLocation(),
				user.getLinkedinUrl(), user.getPortfolioUrl(), user.getAbout());
	}
}

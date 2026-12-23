package com.battlework.user;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class User {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false)
	private String name;

	@Column(nullable = false, unique = true)
	private String email;

	@Column(nullable = false)
	private String passwordHash;

	private String targetRole;
	private String location;
	private String linkedinUrl;
	private String portfolioUrl;
	private String about;

	@Column(nullable = false)
	private Instant createdAt;

	protected User() {
	}

	public User(String name, String email, String passwordHash) {
		this.name = name;
		this.email = email;
		this.passwordHash = passwordHash;
		this.createdAt = Instant.now();
	}

	public void updateProfile(ProfileRequest profile) {
		this.name = profile.name().strip();
		this.targetRole = profile.targetRole();
		this.location = profile.location();
		this.linkedinUrl = profile.linkedinUrl();
		this.portfolioUrl = profile.portfolioUrl();
		this.about = profile.about();
	}

	public Long getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public String getEmail() {
		return email;
	}

	public String getPasswordHash() {
		return passwordHash;
	}

	public String getTargetRole() {
		return targetRole;
	}

	public String getLocation() {
		return location;
	}

	public String getLinkedinUrl() {
		return linkedinUrl;
	}

	public String getPortfolioUrl() {
		return portfolioUrl;
	}

	public String getAbout() {
		return about;
	}
}

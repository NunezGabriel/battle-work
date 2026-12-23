package com.battlework.application;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "notes")
public class Note {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, updatable = false)
	private Long applicationId;

	@Column(nullable = false)
	private String content;

	@Column(nullable = false, updatable = false)
	private Instant createdAt;

	protected Note() {
	}

	public Note(Long applicationId, String content) {
		this.applicationId = applicationId;
		this.content = content.strip();
		this.createdAt = Instant.now();
	}

	public void rewrite(String content) {
		this.content = content.strip();
	}

	public Long getId() {
		return id;
	}

	public String getContent() {
		return content;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}
}

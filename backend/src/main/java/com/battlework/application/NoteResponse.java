package com.battlework.application;

import java.time.Instant;

public record NoteResponse(Long id, String content, Instant createdAt) {

	static NoteResponse from(Note note) {
		return new NoteResponse(note.getId(), note.getContent(), note.getCreatedAt());
	}
}

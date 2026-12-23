package com.battlework.application;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

	List<JobApplication> findByUserId(Long userId);

	@EntityGraph(attributePaths = "stages")
	List<JobApplication> findWithStagesByUserId(Long userId);

	Optional<JobApplication> findByIdAndUserId(Long id, Long userId);
}

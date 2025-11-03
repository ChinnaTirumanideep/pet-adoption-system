package com.petadoption.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.petadoption.backend.model.AdoptionRequest;
import com.petadoption.backend.model.User;

public interface AdoptionRequestRepository extends JpaRepository<AdoptionRequest, Long> {
    List<AdoptionRequest> findByUser(User user);
}

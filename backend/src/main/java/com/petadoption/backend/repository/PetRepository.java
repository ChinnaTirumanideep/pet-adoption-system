package com.petadoption.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.petadoption.backend.model.Pet;

public interface PetRepository extends JpaRepository<Pet, Long> {
    List<Pet> findByStatus(String status);
}

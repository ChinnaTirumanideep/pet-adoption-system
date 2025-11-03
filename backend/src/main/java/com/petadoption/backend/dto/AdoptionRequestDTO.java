package com.petadoption.backend.dto;

public record AdoptionRequestDTO(
        Long id,
        String status,
        String message,
        Long petId,
        String petName,
        String petImageUrl,
        Long userId,
        String userName,
        String userEmail
        ) {

}

package com.petadoption.backend.controller;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.petadoption.backend.model.Pet;
import com.petadoption.backend.service.PetService;

@RestController
@RequestMapping("/api/pets")
public class PetController {

    private final PetService petService;
    private final String uploadDir = "uploads/";

    public PetController(PetService petService) {
        this.petService = petService;

        // Ensure upload directory exists
        File directory = new File(uploadDir);
        if (!directory.exists()) {
            directory.mkdirs();
        }
    }

    // Public: list all pets
    @GetMapping
    public ResponseEntity<List<Pet>> getAllPets() {
        return ResponseEntity.ok(petService.getAllPets());
    }

    // Public: list available pets
    @GetMapping("/available")
    public ResponseEntity<List<Pet>> getAvailablePets() {
        return ResponseEntity.ok(petService.getAvailablePets());
    }

    // Public: get by id
    @GetMapping("/{id}")
    public ResponseEntity<?> getPet(@PathVariable Long id) {
        Optional<Pet> p = petService.getPet(id);
        if (p.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(p.get());
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadImage(@RequestParam("file") MultipartFile file) {
        try {
            String fileExtension = file.getOriginalFilename().substring(file.getOriginalFilename().lastIndexOf("."));
            String fileName = UUID.randomUUID().toString() + fileExtension;

            Path filePath = Paths.get(uploadDir + fileName);
            Files.write(filePath, file.getBytes());

            String imageUrl = "http://localhost:8080/uploads/" + fileName;
            return ResponseEntity.ok(imageUrl);

        } catch (IOException e) {
            return ResponseEntity.status(500).body("File upload error: " + e.getMessage());
        }
    }

    // Admin: create pet
    @PostMapping
    public ResponseEntity<?> createPet(@RequestBody Pet pet) {
        Pet saved = petService.createPet(pet);
        return ResponseEntity.ok(saved);
    }

    // Admin: update pet
    @PutMapping("/{id}")
    public ResponseEntity<?> updatePet(@PathVariable Long id, @RequestBody Pet pet) {
        Optional<Pet> existing = petService.getPet(id);
        if (existing.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Pet e = existing.get();
        e.setName(pet.getName());
        e.setType(pet.getType());
        e.setBreed(pet.getBreed());
        e.setAge(pet.getAge());
        e.setDescription(pet.getDescription());
        e.setImageUrl(pet.getImageUrl());
        e.setStatus(pet.getStatus());

        Pet updated = petService.updatePet(e);
        return ResponseEntity.ok(updated);
    }

    // Admin: delete pet
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePet(@PathVariable Long id) {
        petService.deletePet(id);
        return ResponseEntity.noContent().build();
    }
}

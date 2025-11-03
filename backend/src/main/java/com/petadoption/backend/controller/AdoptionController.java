package com.petadoption.backend.controller;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.petadoption.backend.model.AdoptionRequest;
import com.petadoption.backend.model.Pet;
import com.petadoption.backend.model.User;
import com.petadoption.backend.repository.PetRepository;
import com.petadoption.backend.repository.UserRepository;
import com.petadoption.backend.service.AdoptionService;
import com.petadoption.backend.dto.AdoptionRequestDTO;

@RestController
@RequestMapping("/api/adoptions")
public class AdoptionController {

    private final AdoptionService adoptionService;
    private final UserRepository userRepository;
    private final PetRepository petRepository;

    public AdoptionController(AdoptionService adoptionService, UserRepository userRepository, PetRepository petRepository) {
        this.adoptionService = adoptionService;
        this.userRepository = userRepository;
        this.petRepository = petRepository;
    }

    // Submit adoption request
    @PostMapping("/request")
    public ResponseEntity<?> submitRequest(@RequestBody Map<String, Object> body) {
        Long userId = Long.valueOf(String.valueOf(body.get("userId")));
        Long petId = Long.valueOf(String.valueOf(body.get("petId")));
        String message = (String) body.getOrDefault("message", "");

        Optional<User> userOpt = userRepository.findById(userId);
        Optional<Pet> petOpt = petRepository.findById(petId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "User not found"));
        }
        if (petOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Pet not found"));
        }

        AdoptionRequest req = new AdoptionRequest(userOpt.get(), petOpt.get(), message);
        try {
            AdoptionRequest saved = adoptionService.submitRequest(req);
            return ResponseEntity.ok(saved);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    // Get adoption requests for a user
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserRequests(@PathVariable Long userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "User not found"));
        }
        List<AdoptionRequest> list = adoptionService.getByUser(userOpt.get());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/all")
    public ResponseEntity<List<Map<String, Object>>> getAll() {
        List<AdoptionRequest> list = adoptionService.getAllRequests();

        List<Map<String, Object>> dtoList = list.stream().map(req -> {
            Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", req.getId());
            map.put("status", req.getStatus());
            map.put("message", req.getMessage());
            map.put("petName", req.getPet().getName());
            map.put("petImageUrl", req.getPet().getImageUrl());
            map.put("userName", req.getUser().getName());
            map.put("userEmail", req.getUser().getEmail());
            return map;
        }).toList();

        return ResponseEntity.ok(dtoList);
    }

    // Admin: approve
    @PostMapping("/{id}/approve")
    public ResponseEntity<?> approve(@PathVariable Long id) {
        try {
            AdoptionRequest updated = adoptionService.approveRequest(id);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    // Admin: reject
    @PostMapping("/{id}/reject")
    public ResponseEntity<?> reject(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String reason = body.getOrDefault("reason", "");
        try {
            AdoptionRequest updated = adoptionService.rejectRequest(id, reason);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}

package com.petadoption.backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.petadoption.backend.model.AdoptionRequest;
import com.petadoption.backend.model.Pet;
import com.petadoption.backend.repository.AdoptionRequestRepository;
import com.petadoption.backend.repository.PetRepository;

@Service
public class AdoptionService {
    private final AdoptionRequestRepository adoptionRequestRepository;
    private final PetRepository petRepository;

    public AdoptionService(AdoptionRequestRepository adoptionRequestRepository, PetRepository petRepository) {
        this.adoptionRequestRepository = adoptionRequestRepository;
        this.petRepository = petRepository;
    }

    public AdoptionRequest submitRequest(AdoptionRequest req) {
        // ensure pet available
        Optional<Pet> petOpt = petRepository.findById(req.getPet().getId());
        if (petOpt.isEmpty()) throw new RuntimeException("Pet not found");
        Pet pet = petOpt.get();
        if (!"AVAILABLE".equalsIgnoreCase(pet.getStatus())) {
            throw new RuntimeException("Pet not available for adoption");
        }
        req.setStatus("PENDING");
        return adoptionRequestRepository.save(req);
    }

    public List<AdoptionRequest> getByUser(com.petadoption.backend.model.User user) {
        return adoptionRequestRepository.findByUser(user);
    }

    public Optional<AdoptionRequest> getById(Long id) {
        return adoptionRequestRepository.findById(id);
    }

    public AdoptionRequest approveRequest(Long requestId) {
        AdoptionRequest req = adoptionRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        Pet pet = req.getPet();
        pet.setStatus("ADOPTED");
        petRepository.save(pet);
        req.setStatus("APPROVED");
        return adoptionRequestRepository.save(req);
    }

    public AdoptionRequest rejectRequest(Long requestId, String reason) {
        AdoptionRequest req = adoptionRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        req.setStatus("REJECTED");
        // optionally store reason in message
        if (reason != null && !reason.isEmpty()) {
            req.setMessage(req.getMessage() + "\n[Rejection reason]: " + reason);
        }
        return adoptionRequestRepository.save(req);
    }

    public List<AdoptionRequest> getAllRequests() {
        return adoptionRequestRepository.findAll();
    }
}

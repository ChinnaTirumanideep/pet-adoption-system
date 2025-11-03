package com.petadoption.backend.config;

import com.petadoption.backend.model.Pet;
import com.petadoption.backend.model.User;
import com.petadoption.backend.repository.PetRepository;
import com.petadoption.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Configuration
public class DataLoader {

    @Bean
    CommandLineRunner init(UserRepository userRepo, PetRepository petRepo) {
        return args -> {
            BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

            if (!userRepo.existsByEmail("admin@pet.com")) {
                User admin = new User("Admin", "admin@pet.com", encoder.encode("admin123"), "ADMIN");
                userRepo.save(admin);
            }

            if (!userRepo.existsByEmail("user@pet.com")) {
                User user = new User("User", "user@pet.com", encoder.encode("user123"), "USER");
                userRepo.save(user);
            }

            if (petRepo.count() == 0) {
                petRepo.save(new Pet("Bella", "Dog", "Labrador", 3, "Friendly and playful", ""));
                petRepo.save(new Pet("Milo", "Cat", "Siamese", 2, "Calm indoor cat", ""));
            }
        };
    }
}

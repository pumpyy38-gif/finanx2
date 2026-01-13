package com.finance.tracker.controller;

import com.finance.tracker.model.Transaction;
import com.finance.tracker.model.User;
import com.finance.tracker.repository.TransactionRepository;
import com.finance.tracker.repository.UserRepository;
import io.jsonwebtoken.Jwts;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "*")
public class TransactionController {
    
    @Autowired
    private TransactionRepository transactionRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    // Получение пользователя из токена
    private User getUserFromToken(String token) {
        String email = Jwts.parser()
            .setSigningKey("secretKey")
            .parseClaimsJws(token.replace("Bearer ", ""))
            .getBody()
            .getSubject();
        
        return userRepository.findByEmail(email).orElse(null);
    }
    
    @GetMapping
    public ResponseEntity<List<Transaction>> getAllTransactions(@RequestHeader("Authorization") String token) {
        User user = getUserFromToken(token);
        if (user == null) {
            return ResponseEntity.status(401).build();
        }
        
        List<Transaction> transactions = transactionRepository.findByUserOrderByDateDesc(user);
        return ResponseEntity.ok(transactions);
    }
    
    @PostMapping
    public ResponseEntity<Transaction> createTransaction(
            @RequestBody Transaction transaction, 
            @RequestHeader("Authorization") String token) {
        User user = getUserFromToken(token);
        if (user == null) {
            return ResponseEntity.status(401).build();
        }
        
        transaction.setUser(user);
        transaction.setDate(new Date().toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDate());
        Transaction savedTransaction = transactionRepository.save(transaction);
        return ResponseEntity.ok(savedTransaction);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Transaction> updateTransaction(
            @PathVariable Long id, 
            @RequestBody Transaction transactionDetails,
            @RequestHeader("Authorization") String token) {
        User user = getUserFromToken(token);
        if (user == null) {
            return ResponseEntity.status(401).build();
        }
        
        Optional<Transaction> optionalTransaction = transactionRepository.findById(id);
        if (!optionalTransaction.isPresent()) {
            return ResponseEntity.notFound().build();
        }
        
        Transaction transaction = optionalTransaction.get();
        if (!transaction.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }
        
        transaction.setType(transactionDetails.getType());
        transaction.setAmount(transactionDetails.getAmount());
        transaction.setCategory(transactionDetails.getCategory());
        transaction.setDate(transactionDetails.getDate());
        transaction.setDescription(transactionDetails.getDescription());
        
        Transaction updatedTransaction = transactionRepository.save(transaction);
        return ResponseEntity.ok(updatedTransaction);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(
            @PathVariable Long id, 
            @RequestHeader("Authorization") String token) {
        User user = getUserFromToken(token);
        if (user == null) {
            return ResponseEntity.status(401).build();
        }
        
        Optional<Transaction> optionalTransaction = transactionRepository.findById(id);
        if (!optionalTransaction.isPresent()) {
            return ResponseEntity.notFound().build();
        }
        
        Transaction transaction = optionalTransaction.get();
        if (!transaction.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }
        
        transactionRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}

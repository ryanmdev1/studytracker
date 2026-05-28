package com.example.demo.service;

import com.example.demo.model.Assignment;
import com.example.demo.repository.AssignmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Optional;

@Service
public class AssignmentService {
    
    private final AssignmentRepository assignmentRepository;

    public AssignmentService(AssignmentRepository assignmentRepository) {
        this.assignmentRepository = assignmentRepository;
    }

    public List<Assignment> getAssignments(Long courseId, Long ownerId) {
        if (courseId != null) {
            return assignmentRepository.findByCourse_Id(courseId);
        }

        if (ownerId != null) {
            return assignmentRepository.findByOwnerId(ownerId);
        }
        
        return assignmentRepository.findAll();
    }

    public Assignment getAssignment(Long id) {
        return assignmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignment not found"));
    }

    public Assignment createAssignment(Assignment assignment) {
        assignment.setId(null);
        return assignmentRepository.save(assignment);
    }

    public Assignment editAssignment(Long id, Assignment updatedAssignment) {
        if (!assignmentRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignment not found");
        }
        updatedAssignment.setId(id);
        return assignmentRepository.save(updatedAssignment);
    }

    public void deleteAssignment(Long id) {
        if (!assignmentRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignment not found");
        }
        assignmentRepository.deleteById(id);
    }
}
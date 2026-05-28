package com.example.demo.controller;

import java.util.List;

import com.example.demo.service.StudySessionService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.model.StudySession;
import com.example.demo.repository.StudySessionRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/studysessions")
public class StudySessionController {

    private final StudySessionService studySessionService;

    public StudySessionController(StudySessionService studySessionService) {
        this.studySessionService = studySessionService;
    }

    @GetMapping
    public List<StudySession> getStudySessions(@RequestParam(required = false) Long courseId,
                                               @RequestParam(required = false) Long ownerId) {
        return studySessionService.getStudySessions(courseId, ownerId);
    }

    @GetMapping("/{id}")
    public StudySession getStudySession(@PathVariable Long id) {
        return studySessionService.getStudySession(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StudySession createStudySession(@Valid @RequestBody StudySession studySession) {
        return studySessionService.createStudySession(studySession);
    }

    @PutMapping("/{id}")
    public StudySession editStudySession(@PathVariable Long id, @Valid @RequestBody StudySession updatedStudySession) {
        return studySessionService.editStudySession(id, updatedStudySession);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStudySession(@PathVariable Long id) {
        studySessionService.deleteStudySession(id);
    }
}

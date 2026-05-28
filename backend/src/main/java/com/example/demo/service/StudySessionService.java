package com.example.demo.service;

import com.example.demo.model.StudySession;
import com.example.demo.repository.StudySessionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class StudySessionService {

    private final StudySessionRepository studySessionRepository;

    public StudySessionService(StudySessionRepository studySessionRepository) {
        this.studySessionRepository = studySessionRepository;
    }

    public List<StudySession> getStudySessions(Long courseId, Long ownerId) {
        if (courseId != null) {
            return studySessionRepository.findByCourse_Id(courseId);
        }

        if(ownerId != null) {
            return studySessionRepository.findByOwnerId(ownerId);
        }
        
        return studySessionRepository.findAll();
    }

    public StudySession getStudySession(Long id) {
        return studySessionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Study session not found"));
    }

    public StudySession createStudySession(StudySession studySession) {
        studySession.setId(null);
        return studySessionRepository.save(studySession);
    }

    public StudySession editStudySession(Long id, StudySession updatedStudySession) {
        if (!studySessionRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Study session not found");
        }
        updatedStudySession.setId(id);
        return studySessionRepository.save(updatedStudySession);
    }

    public void deleteStudySession(Long id) {
        if (!studySessionRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Study session not found");
        }
        studySessionRepository.deleteById(id);
    }
}
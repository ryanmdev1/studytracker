package com.example.demo.service;

import com.example.demo.model.Course;
import com.example.demo.model.User;
import com.example.demo.repository.CourseRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.repository.AssignmentRepository;
import com.example.demo.repository.StudySessionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;


import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final AssignmentRepository assignmentRepository;
    private final StudySessionRepository studySessionRepository;

    public CourseService(CourseRepository courseRepository, UserRepository userRepository, AssignmentRepository assignmentRepository, StudySessionRepository studySessionRepository) {
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.assignmentRepository = assignmentRepository;
        this.studySessionRepository = studySessionRepository;
    }

    public List<Course> getCourses(Long ownerId) {

        if (ownerId != null) {
            return courseRepository.findByOwnerId(ownerId);
        }

        return courseRepository.findAll();
    }

    public Course getCourse(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found"));
    }

    public Course createCourse(Course course, Long ownerId) {
        course.setId(null);
        if (ownerId != null) {
            User owner = userRepository.findById(ownerId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
            course.setOwner(owner);
        }
        return courseRepository.save(course);
    }

    public Course editCourse(Long id, Course updatedCourse, Long ownerId) {
        if (!courseRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found");
        }
        updatedCourse.setId(id);
        if (ownerId != null) {
            User owner = userRepository.findById(ownerId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
            updatedCourse.setOwner(owner);
        }
        return courseRepository.save(updatedCourse);

    }

    public void deleteCourse(Long id) {
        if (!courseRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found");
        }

        if (!assignmentRepository.findByCourse_Id(id).isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, 
                "Can't delete courses with active assignments");
        }

        if(!studySessionRepository.findByCourse_Id(id).isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Can't delete courses with active study sessions");
        }

        courseRepository.deleteById(id);
    }
}
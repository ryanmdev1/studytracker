package com.example.demo.repository;

import com.example.demo.model.Assignment;
import com.example.demo.model.Course;
import com.example.demo.model.StudySession;
import com.example.demo.model.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Transactional
public class RepositoryTests {
    @Autowired
    private AssignmentRepository assignmentRepository;
    @Autowired
    private StudySessionRepository studySessionRepository;
    @Autowired
    private CourseRepository courseRepository;
    @Autowired
    private UserRepository userRepository;

    private Course course;
    private User user;

    @BeforeEach
    void setup() {
        assignmentRepository.deleteAll();
        studySessionRepository.deleteAll();
        courseRepository.deleteAll();
        userRepository.deleteAll();
        user = new User();
        user.setName("RepoUser");
        user.setEmail("repo@user.com");
        user.setPassword("pw");
        user = userRepository.save(user);
        course = new Course();
        course.setName("RepoCourse");
        course.setOwner(user);
        course = courseRepository.save(course);
    }

    @Test
    void testFindAssignmentByCourse() {
        Assignment a = new Assignment();
        a.setTitle("RepoA");
        a.setCourse(course);
        assignmentRepository.save(a);
        List<Assignment> found = assignmentRepository.findByCourse_Id(course.getId());
        assertThat(found).hasSize(1);
        assertThat(found.get(0).getTitle()).isEqualTo("RepoA");
    }

    @Test
    void testFindStudySessionByCourse() {
        StudySession s = new StudySession();
        s.setTitle("RepoS");
        s.setCourse(course);
        studySessionRepository.save(s);
        List<StudySession> found = studySessionRepository.findByCourse_Id(course.getId());
        assertThat(found).hasSize(1);
        assertThat(found.get(0).getTitle()).isEqualTo("RepoS");
    }

    @Test
    void testFindUserByEmail() {
        Optional<User> found = userRepository.findByEmail("repo@user.com");
        assertThat(found).isPresent();
        assertThat(found.get().getName()).isEqualTo("RepoUser");
    }
}

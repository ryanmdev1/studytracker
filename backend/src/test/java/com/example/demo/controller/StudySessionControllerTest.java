package com.example.demo.controller;

import com.example.demo.model.StudySession;
import com.example.demo.model.Course;
import com.example.demo.repository.StudySessionRepository;
import com.example.demo.repository.CourseRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@Transactional
public class StudySessionControllerTest {
    @Autowired
    private WebApplicationContext context;
    
    private MockMvc mockMvc;
    @Autowired
    private StudySessionRepository studySessionRepository;
    @Autowired
    private CourseRepository courseRepository;

    private Course course;

    @BeforeEach
    void setup() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
        studySessionRepository.deleteAll();
        courseRepository.deleteAll();
        course = new Course();
        course.setName("Test Course");
        course = courseRepository.save(course);
    }

    @Test
    void testCreateAndGetStudySession() throws Exception {
        String json = "{" +
                "\"title\":\"Session 1\"," +
                "\"course\": {\"id\": " + course.getId() + "}," +
                "\"start\":\"2026-04-02T10:00:00\"," +
                "\"end\":\"2026-04-02T12:00:00\"}";
        mockMvc.perform(post("/api/studysessions")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.title").value("Session 1"));

        mockMvc.perform(get("/api/studysessions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title").value("Session 1"));
    }

    @Test
    void testFilterStudySessionsByCourse() throws Exception {
        StudySession s1 = new StudySession();
        s1.setTitle("Session A");
        s1.setCourse(course);
        s1.setStart(LocalDateTime.now());
        s1.setEnd(LocalDateTime.now().plusHours(1));
        studySessionRepository.save(s1);

        mockMvc.perform(get("/api/studysessions?courseId=" + course.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title").value("Session A"));
    }
}

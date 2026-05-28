package com.example.demo.controller;

import com.example.demo.model.Assignment;
import com.example.demo.model.Course;
import com.example.demo.repository.AssignmentRepository;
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

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@Transactional
public class AssignmentControllerTest {
    @Autowired
    private WebApplicationContext context;
    
    private MockMvc mockMvc;
    @Autowired
    private AssignmentRepository assignmentRepository;
    @Autowired
    private CourseRepository courseRepository;

    private Course course;

    @BeforeEach
    void setup() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
        assignmentRepository.deleteAll();
        courseRepository.deleteAll();
        course = new Course();
        course.setName("Test Course");
        course = courseRepository.save(course);
    }

    @Test
    void testCreateAndGetAssignment() throws Exception {
        String json = "{" +
                "\"title\":\"Test Assignment\"," +
                "\"course\": {\"id\": " + course.getId() + "}," +
                "\"priority\":1}";
        mockMvc.perform(post("/api/assignments")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.title").value("Test Assignment"));

        mockMvc.perform(get("/api/assignments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title").value("Test Assignment"));
    }

    @Test
    void testFilterAssignmentsByCourse() throws Exception {
        Assignment a1 = new Assignment();
        a1.setTitle("A1");
        a1.setCourse(course);
        assignmentRepository.save(a1);

        mockMvc.perform(get("/api/assignments?courseId=" + course.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title").value("A1"));
    }
}

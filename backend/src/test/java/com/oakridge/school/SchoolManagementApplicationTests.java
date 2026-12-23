package com.oakridge.school;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class SchoolManagementApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void dashboardSummaryLoadsSeededData() throws Exception {
        mockMvc.perform(get("/api/dashboard/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStudents").value(8))
                .andExpect(jsonPath("$.totalTeachers").value(5))
                .andExpect(jsonPath("$.totalCourses").value(5));
    }

    @Test
    void canCreateAndDeleteStudent() throws Exception {
        String body = """
                {
                  "fullName": "Elena Rostova",
                  "email": "elena.rostova@student.oakridge.edu",
                  "phone": "+1-555-2211",
                  "gradeLevel": "Grade 11",
                  "section": "A",
                  "guardianName": "Viktor Rostov"
                }
                """;

        String response = mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentCode").exists())
                .andExpect(jsonPath("$.fullName").value("Elena Rostova"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        Number idNum = com.jayway.jsonpath.JsonPath.read(response, "$.id");
        mockMvc.perform(delete("/api/students/" + idNum.longValue()))
                .andExpect(status().isNoContent());
    }
}

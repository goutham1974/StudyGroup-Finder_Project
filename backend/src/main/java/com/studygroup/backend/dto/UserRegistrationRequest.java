package com.studygroup.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserRegistrationRequest {
    private String name;
    private String email;
    private String password;
    private String universityName;
    private Integer universityPassingYear;
    private String secondarySchool;
    private Integer secondarySchoolPassingYear;
    private Double secondarySchoolPercentage;
    private String higherSecondarySchool;
    private Integer higherSecondaryPassingYear;
    private Double higherSecondaryPercentage;
    private Double universityPassingGPA;
    private String bio;
}

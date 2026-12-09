package com.timemanagement.service;

import com.timemanagement.model.Task;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class SmartPlanService {

    private final ReminderService reminderService;

    public SmartPlanService(ReminderService reminderService) {
        this.reminderService = reminderService;
    }

    public Map<String, Object> generateSmartPlan(Task task) {
        String category = task.getCategory() != null ? task.getCategory().trim().toLowerCase() : "";
        String combinedText = ((task.getName() != null ? task.getName() : "") + " " +
                (task.getDescription() != null ? task.getDescription() : "")).toLowerCase();

        String planType = "GENERAL_REMINDER_PLAN";
        List<String> steps = List.of(
                "Task ka main step clear karein",
                "Suggested reminder time ke hisaab se kaam complete karein"
        );

        if (category.contains("travel") || category.contains("trip") || combinedText.contains("trip") || combinedText.contains("travel")) {
            planType = "TRAVEL_TRIP_PLAN";
            steps = List.of(
                    "Tickets, bookings, aur ID documents verify karke ek saath rakhein",
                    "Weather aur route ke hisaab se kapde, charger/power bank, aur zaroori saaman pack karein",
                    "Medicines, water bottle, aur payment/emergency backup ready rakhein",
                    "Departure time aur return plan check karke niklein"
            );
        } else if (category.contains("assign") || category.contains("study") || combinedText.contains("assignment") || combinedText.contains("lab")) {
            planType = "STUDENT_ASSIGNMENT_PLAN";
            steps = List.of(
                    "Assignment topic, requirements, aur deadline check karein",
                    "Main points/questions/code ka rough outline banayein",
                    "Content/solution complete karke examples ya edge cases check karein",
                    "Submit karne se pehle final review aur formatting verify karein"
            );
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("taskName", task.getName());
        response.put("category", task.getCategory());
        response.put("planType", planType);
        response.put("suggestedReminder", reminderService.suggestReminder(task));
        response.put("steps", steps);
        return response;
    }
}

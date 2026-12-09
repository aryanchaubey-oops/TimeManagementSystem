package com.timemanagement.service;

import com.timemanagement.model.Task;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;

@Service
public class ReminderService {

    public String suggestReminder(Task task) {
        String deadlineStr = task.getDeadline();
        int importance = task.getImportance();

        if (deadlineStr != null && !deadlineStr.isBlank()) {
            try {
                LocalDate deadlineDate = LocalDate.parse(deadlineStr.trim());
                LocalDate today = LocalDate.now();

                if (!deadlineDate.isAfter(today)) {
                    return importance >= 4
                            ? "Aaj hi subah/dopahar ke slot mein reminder set karein"
                            : "Aaj shaam 06:00 PM ka reminder set karein";
                }
                if (deadlineDate.equals(today.plusDays(1))) {
                    return "Kal subah 08:30 AM ka reminder set karein";
                }
                return deadlineDate.minusDays(1) + " ko subah 09:00 AM ka reminder set karein";
            } catch (DateTimeParseException ignored) {
            }
        }

        return importance >= 4
                ? "Aaj 05:00 PM ka reminder set karein"
                : "Aaj shaam 07:30 PM ka reminder set karein";
    }

    public List<Task> getDueOrUpcomingTasks(List<Task> tasks) {
        LocalDate today = LocalDate.now();
        return tasks.stream()
                .filter(t -> !"COMPLETED".equalsIgnoreCase(t.getStatus()))
                .filter(t -> {
                    String d = t.getDeadline();
                    if (d == null || d.isBlank()) return false;
                    try {
                        LocalDate deadlineDate = LocalDate.parse(d.trim());
                        return !deadlineDate.isAfter(today.plusDays(1));
                    } catch (DateTimeParseException e) {
                        return false;
                    }
                })
                .toList();
    }
}

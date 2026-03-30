package org.example.series.api.controller;

import jakarta.validation.Valid;
import org.example.series.api.dto.SeriesListRequest;
import org.example.series.api.dto.SeriesRequest;
import org.example.series.api.dto.SeriesResponse;
import org.example.series.api.service.SeriesApiService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/series")
public class SeriesController {

    private final SeriesApiService service;

    public SeriesController(SeriesApiService service) {
        this.service = service;
    }

    @GetMapping
    public List<SeriesResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public SeriesResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @GetMapping("/top")
    public List<SeriesResponse> top(@RequestParam(defaultValue = "5") int n) {
        if (n <= 0) {
            throw new IllegalArgumentException("Parameter 'n' must be greater than 0");
        }
        return service.top(n);
    }

    @GetMapping("/search")
    public SeriesResponse search(@RequestParam(required = false) String query) {
        if (query == null || query.isBlank()) {
            throw new IllegalArgumentException("Query parameter is required");
        }
        return service.search(query);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SeriesResponse create(@Valid @RequestBody SeriesRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public SeriesResponse update(@PathVariable Long id,
                                 @Valid @RequestBody SeriesRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    @PostMapping("/_list")
    public Map<String, Object> list(@Valid @RequestBody SeriesListRequest request) {

        Sort sort = Sort.by(
                Sort.Direction.fromString(request.getDirection()),
                request.getSortBy()
        );

        int pageIndex = Math.max(0, request.getPage() - 1);

        Pageable pageable = PageRequest.of(
                pageIndex,
                request.getSize(),
                sort
        );

        Page<SeriesResponse> page = service.search(
                request.getStudioId(),
                request.getMinRating(),
                request.getYear(),
                request.getGenre(),
                request.getQuery(),
                pageable
        );

        return Map.of(
                "list", page.getContent(),
                "totalPages", page.getTotalPages(),
                "totalElements", page.getTotalElements(),
                "page", request.getPage(),
                "size", request.getSize()
        );
    }

    @PostMapping("/_report")
    public ResponseEntity<?> report(@Valid @RequestBody SeriesListRequest request) {
        return service.generateReport(request);
    }

    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    public Map<String, Object> upload(@RequestParam("file") MultipartFile file) {
        return service.upload(file);
    }

    @GetMapping("/_report/{jobId}")
    public ResponseEntity<byte[]> downloadReport(@PathVariable String jobId) {
        return service.downloadReport(jobId);
    }
}
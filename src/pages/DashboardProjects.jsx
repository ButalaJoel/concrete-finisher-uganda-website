// ======================================================
// FILE: DashboardProjects.jsx
//
// PROJECT:
// Concrete Finisher Uganda Website
//
// PURPOSE:
// Admin project management page.
//
// RESPONSIBILITIES:
// • Create projects
// • Edit projects
// • Delete projects
// • Set project status
// • Set project value
// • Upload project images
// • Display existing projects
// • Handle loading states
// • Handle error states
// • Handle success messages
// • Handle project pagination
//
// AUTHOR:
// Joel Butala
// ======================================================

import { PROJECT_CATEGORIES, PROJECT_SERVICES, slugify } from "../data/projectOptions";
import { compressImage, compressImages } from "../utils/compressImage";
import "../styles/dashboard/DashboardProjects.css";

import {
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";

import {
    useSearchParams
} from "react-router-dom";
import { getAuthHeaders } from "../utils/auth";


// ======================================================
// API BASE URL
// ======================================================

const API_BASE_URL = import.meta.env.VITE_API_URL;
const API_URL = `${API_BASE_URL}/api/projects`;

const getImageUrl = (imagePath) => {
    if (!imagePath) return "";
    if (
        imagePath.startsWith("http://") ||
        imagePath.startsWith("https://")
    ) {
        return imagePath;
    }
    return `${API_BASE_URL}${imagePath}`;
};


// ======================================================
// EMPTY FORM
// ======================================================

const emptyForm = {

    title: "",

    slug: "",

    category: "",

    service: "",

    client: "",

    location: "",

    industry: "",

    surfaceArea: "",

    completionTime: "",

    system: "",

    status: "Pending",

    projectValue: "",

    shortDescription: "",

    overview: "",

    challenge: "",

    solution: "",

};


// ======================================================
// DASHBOARD PROJECTS
// ======================================================

function DashboardProjects() {

    // ==================================================
    // SEARCH RESULT NAVIGATION
    //
    // Reads the project slug from the URL.
    //
    // Example:
    //
    // /dashboard/projects?project=office-epoxy-floor
    // ==================================================

    const [searchParams, setSearchParams] =
        useSearchParams();


    const searchedProjectSlug =
        searchParams.get("project");

    // ==================================================
    // FORM STATE
    // ==================================================

    const [formData, setFormData] =
        useState(emptyForm);


    // ==================================================
    // PROJECT LIST
    // ==================================================

    const [projects, setProjects] =
        useState([]);


    // ==================================================
    // PAGINATION STATE
    // ==================================================

    const [currentPage, setCurrentPage] =
        useState(1);


    const [pagination, setPagination] =
        useState({

            currentPage: 1,

            totalPages: 1,

            totalProjects: 0,

            limit: 6,

            hasNextPage: false,

            hasPreviousPage: false,

        });


    // ==================================================
    // EDIT MODE
    //
    // null = creating
    // project object = editing
    // ==================================================

    const [editingProject, setEditingProject] =
        useState(null);


    // ==================================================
    // IMAGE STATE
    // ==================================================

    const [heroImage, setHeroImage] =
        useState(null);


    const [beforeImages, setBeforeImages] =
        useState([]);


    const [afterImages, setAfterImages] =
        useState([]);


    // ==================================================
    // IMAGE PREVIEW STATE
    // ==================================================

    const [heroPreview, setHeroPreview] =
        useState("");


    const [beforePreviews, setBeforePreviews] =
        useState([]);


    const [afterPreviews, setAfterPreviews] =
        useState([]);


    // ==================================================
    // PROJECT LIST LOADING STATE
    // ==================================================

    const [projectsLoading, setProjectsLoading] =
        useState(true);


    // ==================================================
    // FORM LOADING STATE
    // ==================================================

    const [formLoading, setFormLoading] =
        useState(false);


    // ==================================================
    // DELETE LOADING STATE
    // ==================================================

    const [deleteLoading, setDeleteLoading] =
        useState(null);


    // ==================================================
    // PROJECT LIST ERROR
    // ==================================================

    const [projectsError, setProjectsError] =
        useState("");


    // ==================================================
    // FORM ERROR
    // ==================================================

    const [formError, setFormError] =
        useState("");


    // ==================================================
    // SUCCESS MESSAGE
    // ==================================================

    const [message, setMessage] =
        useState("");

    const projectsRequestRef = useRef(null);


    // ==================================================
    // FETCH PROJECTS
    //
    // This function loads a specific backend page.
    //
    // Example:
    //
    // fetchProjects(1)
    // fetchProjects(2)
    // fetchProjects(3)
    //
    // ==================================================

    const fetchProjects = useCallback(async (page = 1) => {
        projectsRequestRef.current?.abort();
        const controller = new AbortController();
        projectsRequestRef.current = controller;

        setProjectsLoading(true);

        setProjectsError("");


        try {

            const response =
                await fetch(

                    `${API_URL}?page=${page}&limit=6`,
                    { signal: controller.signal, headers: getAuthHeaders() }

                );


            const result =
                await response.json();

            if (controller.signal.aborted) {
                return;
            }


            // ==========================================
            // HANDLE API ERROR
            // ==========================================

            if (!response.ok) {

                throw new Error(

                    result.message ||
                    "Unable to load projects."

                );

            }


            // ==========================================
            // SAVE PROJECTS
            // ==========================================

            setProjects(

                result.data || []

            );


            // ==========================================
            // SAVE PAGINATION DATA
            // ==========================================

            setPagination(

                result.pagination || {

                    currentPage: page,

                    totalPages: 1,

                    totalProjects:
                        result.data?.length || 0,

                    limit: 6,

                    hasNextPage: false,

                    hasPreviousPage:
                        page > 1,

                }

            );


            // ==========================================
            // SAVE CURRENT PAGE
            // ==========================================

            setCurrentPage(

                result.pagination?.currentPage ||
                page

            );


        } catch (error) {
            if (controller.signal.aborted) {
                return;
            }

            console.error(

                "Fetch projects error:",

                error

            );


            setProjectsError(

                error.message ||
                "Unable to load projects."

            );

        } finally {
            if (!controller.signal.aborted) {
                setProjectsLoading(false);
            }

        }

    }, []);

    // ==================================================
    // OPEN SEARCHED PROJECT
    //
    // When a project slug exists in the URL,
    // fetch that exact project directly from the API.
    //
    // This works even if the project normally belongs
    // to another pagination page.
    // ==================================================

    const openSearchedProject = useCallback(async (
        projectSlug
    ) => {
        projectsRequestRef.current?.abort();
        const controller = new AbortController();
        projectsRequestRef.current = controller;

        try {

            setProjectsLoading(true);

            setProjectsError("");


            // ==========================================
            // FETCH EXACT PROJECT USING ITS SLUG
            // ==========================================

            const response =
                await fetch(

                    `${API_URL}/${encodeURIComponent(
                        projectSlug
                    )}`,
                    { signal: controller.signal, headers: getAuthHeaders() }

                );


            const result =
                await response.json();

            if (controller.signal.aborted) {
                return;
            }


            // ==========================================
            // HANDLE API ERROR
            // ==========================================

            if (!response.ok) {

                throw new Error(

                    result.message ||
                    "Unable to open searched project."

                );

            }


            const project =
                result.data;


            // ==========================================
            // PROJECT NOT FOUND SAFETY CHECK
            // ==========================================

            if (!project) {

                throw new Error(
                    "Project not found."
                );

            }


            // ==========================================
            // OPEN EXISTING EDIT MODE
            //
            // The searched project is placed into the
            // same edit workflow already used when the
            // administrator clicks Edit.
            // ==========================================

            setEditingProject(
                project
            );


            // ==========================================
            // POPULATE FORM WITH PROJECT DATA
            // ==========================================

            setFormData({

                title:
                    project.title || "",

                slug:
                    project.slug || "",

                category:
                    project.category || "",

                service:
                    project.service || "",

                client:
                    project.client || "",

                location:
                    project.location || "",

                industry:
                    project.industry || "",

                surfaceArea:
                    project.surfaceArea || "",

                completionTime:
                    project.completionTime || "",

                system:
                    project.system || "",

                status:
                    project.status || "Pending",

                projectValue:
                    project.projectValue || "",

                shortDescription:
                    project.shortDescription || "",

                overview:
                    project.overview || "",

                challenge:
                    project.challenge || "",

                solution:
                    project.solution || "",

            });


            // ==========================================
            // SHOW EXISTING IMAGES
            //
            // These are previews only. We are not
            // re-uploading the existing images.
            // ==========================================

            setHeroPreview(

                getImageUrl(
                    project.heroImage
                )

            );


            setBeforePreviews(

                (project.beforeImages || []).map(
                    (image) => ({

                        existing: true,

                        url:
                            getImageUrl(image),

                    })
                )

            );


            setAfterPreviews(

                (project.afterImages || []).map(
                    (image) => ({

                        existing: true,

                        url:
                            getImageUrl(image),

                    })
                )

            );


            // ==========================================
            // CLEAR NEW FILE STATE
            //
            // We only want existing image previews here.
            // ==========================================

            setHeroImage(null);

            setBeforeImages([]);

            setAfterImages([]);


            // ==========================================
            // SCROLL TO PROJECT FORM
            //
            // Wait briefly for React to render edit mode,
            // then move the administrator to the form.
            // ==========================================

            setTimeout(() => {

                const formElement =
                    document.querySelector(
                        ".dashboard-project-form"
                    );


                if (formElement) {

                    formElement.scrollIntoView({

                        behavior: "smooth",

                        block: "start",

                    });

                }

            }, 100);


            // ==========================================
            // REMOVE SEARCH PARAMETER
            //
            // This prevents the project from reopening
            // again if the page state updates.
            // ==========================================

            setSearchParams({});


        } catch (error) {
            if (controller.signal.aborted) {
                return;
            }

            console.error(

                "Open searched project error:",

                error

            );


            setProjectsError(

                error.message ||
                "Unable to open searched project."

            );

        } finally {
            if (!controller.signal.aborted) {
                setProjectsLoading(false);
            }

        }

    }, [setSearchParams]);

    useEffect(() => {
        let isCurrent = true;
        Promise.resolve().then(() => {
            if (!isCurrent) {
                return;
            }

            if (searchedProjectSlug) {
                openSearchedProject(searchedProjectSlug);
            } else {
                fetchProjects(1);
            }
        });

        return () => {
            isCurrent = false;
            projectsRequestRef.current?.abort();
        };
    }, [fetchProjects, openSearchedProject, searchedProjectSlug]);

    // ==================================================
    // HANDLE TEXT INPUTS
    // ==================================================

    const handleChange = (event) => {

        const {
            name,
            value
        } = event.target;


        setFormData((previous) => {

            const next = {
                ...previous,
                [name]: name === "slug" ? slugify(value) : value,
            };

            // While adding a project, the web address follows the
            // title until it's edited by hand.
            if (
                name === "title" &&
                !editingProject &&
                (!previous.slug || previous.slug === slugify(previous.title))
            ) {
                next.slug = slugify(value);
            }

            return next;

        });


        if (formError) {

            setFormError("");

        }

    };


    // ==================================================
    // HANDLE HERO IMAGE
    // ==================================================

    const handleHeroImage = (event) => {

        const file =
            event.target.files[0];


        setHeroImage(
            file || null
        );


        if (file) {

            setHeroPreview(

                URL.createObjectURL(file)

            );

        }

    };


    // ==================================================
    // HANDLE BEFORE IMAGES
    // ==================================================

    const handleBeforeImages = (event) => {

        const files =
            Array.from(
                event.target.files
            ).slice(0, 4);


        setBeforeImages(files);


        setBeforePreviews(

            files.map((file) => ({

                file,

                url:
                    URL.createObjectURL(file),

            }))

        );

    };


    // ==================================================
    // HANDLE AFTER IMAGES
    // ==================================================

    const handleAfterImages = (event) => {

        const files =
            Array.from(
                event.target.files
            ).slice(0, 4);


        setAfterImages(files);


        setAfterPreviews(

            files.map((file) => ({

                file,

                url:
                    URL.createObjectURL(file),

            }))

        );

    };


    // ==================================================
    // REMOVE HERO IMAGE
    // ==================================================

    const removeHeroImage = () => {

        setHeroImage(null);

        setHeroPreview("");

    };


    // ==================================================
    // REMOVE BEFORE IMAGE
    // ==================================================

    const removeBeforeImage = (index) => {

        setBeforeImages((previous) =>

            previous.filter(

                (_, imageIndex) =>
                    imageIndex !== index

            )

        );


        setBeforePreviews((previous) =>

            previous.filter(

                (_, imageIndex) =>
                    imageIndex !== index

            )

        );

    };


    // ==================================================
    // REMOVE AFTER IMAGE
    // ==================================================

    const removeAfterImage = (index) => {

        setAfterImages((previous) =>

            previous.filter(

                (_, imageIndex) =>
                    imageIndex !== index

            )

        );


        setAfterPreviews((previous) =>

            previous.filter(

                (_, imageIndex) =>
                    imageIndex !== index

            )

        );

    };


    // ==================================================
    // RESET FORM
    // ==================================================

    const resetForm = () => {

        setFormData(emptyForm);

        setHeroImage(null);

        setBeforeImages([]);

        setAfterImages([]);

        setHeroPreview("");

        setBeforePreviews([]);

        setAfterPreviews([]);

        setEditingProject(null);

        setFormError("");

    };


    // ==================================================
    // START EDITING PROJECT
    // ==================================================

    const handleEdit = (project) => {

        setEditingProject(project);


        // ==============================================
        // LOAD PROJECT DATA INTO FORM
        // ==============================================

        setFormData({

            title:
                project.title || "",

            slug:
                project.slug || "",

            category:
                project.category || "",

            service:
                project.service || "",

            client:
                project.client || "",

            location:
                project.location || "",

            industry:
                project.industry || "",

            surfaceArea:
                project.surfaceArea || "",

            completionTime:
                project.completionTime || "",

            system:
                project.system || "",

            status:
                project.status || "Pending",

            projectValue:
                project.projectValue ?? 0,

            shortDescription:
                project.shortDescription || "",

            overview:
                project.overview || "",

            challenge:
                project.challenge || "",

            solution:
                project.solution || "",

        });


        // ==============================================
        // LOAD EXISTING HERO IMAGE
        // ==============================================

        if (project.heroImage) {

            setHeroPreview(

                getImageUrl(
                    project.heroImage
                )

            );

        } else if (project.image) {

            setHeroPreview(

                getImageUrl(
                    project.image
                )

            );

        } else {

            setHeroPreview("");

        }


        // ==============================================
        // LOAD EXISTING BEFORE IMAGES
        // ==============================================

        setBeforePreviews(

            Array.isArray(project.beforeImages)

                ? project.beforeImages.map(
                    (image) => ({

                        file: null,

                        url:
                            getImageUrl(image),

                    })
                )

                : []

        );


        // ==============================================
        // LOAD EXISTING AFTER IMAGES
        // ==============================================

        setAfterPreviews(

            Array.isArray(project.afterImages)

                ? project.afterImages.map(
                    (image) => ({

                        file: null,

                        url:
                            getImageUrl(image),

                    })
                )

                : []

        );


        setHeroImage(null);

        setBeforeImages([]);

        setAfterImages([]);

        setMessage("");

        setFormError("");


        // ==============================================
        // MOVE TO FORM
        // ==============================================

        window.scrollTo({

            top: 0,

            behavior: "smooth",

        });

    };


    // ==================================================
    // CREATE / UPDATE PROJECT
    // ==================================================

    const handleSubmit = async (event) => {

        event.preventDefault();


        setFormLoading(true);

        setMessage("");

        setFormError("");


        try {

            // ==========================================
            // CREATE MULTIPART FORM DATA
            // ==========================================

            const data =
                new FormData();


            // ==========================================
            // ADD TEXT FIELDS
            // ==========================================

            Object.entries(formData).forEach(

                ([key, value]) => {

                    data.append(

                        key,

                        value

                    );

                }

            );


            // ==========================================
            // ADD HERO IMAGE
            // ==========================================

            // Photos are shrunk in the browser first, so a
            // 15 MB phone photo uploads as well under 1 MB.
            const [readyHero, readyBefore, readyAfter] =
                await Promise.all([
                    heroImage ? compressImage(heroImage) : null,
                    compressImages(beforeImages),
                    compressImages(afterImages),
                ]);

            if (readyHero) {

                data.append(

                    "heroImage",

                    readyHero

                );

            }


            // ==========================================
            // ADD BEFORE IMAGES
            // ==========================================

            readyBefore.forEach((file) => {

                data.append(

                    "beforeImages",

                    file

                );

            });


            // ==========================================
            // ADD AFTER IMAGES
            // ==========================================

            readyAfter.forEach((file) => {

                data.append(

                    "afterImages",

                    file

                );

            });


            // ==========================================
            // DETERMINE CREATE / UPDATE
            // ==========================================

            const isEditing =
                Boolean(editingProject);


            const url =

                isEditing

                    ? `${API_URL}/${editingProject._id}`

                    : API_URL;


            const method =

                isEditing

                    ? "PUT"

                    : "POST";


            // ==========================================
            // SEND REQUEST
            // ==========================================

            const response =
                await fetch(

                    url,

                    {

                        method,
                        headers: getAuthHeaders(),

                        body: data,

                    }

                );


            const result =
                await response.json();


            // ==========================================
            // HANDLE API ERROR
            // ==========================================

            if (!response.ok) {

                throw new Error(

                    result.message ||

                    (
                        isEditing

                            ? "Unable to update project."

                            : "Unable to create project."
                    )

                );

            }


            // ==========================================
            // SUCCESS MESSAGE
            // ==========================================

            setMessage(

                isEditing

                    ? "Project updated successfully."

                    : "Project created successfully."

            );


            // ==========================================
            // RESET FORM
            // ==========================================

            resetForm();


            // ==========================================
            // REFRESH PROJECTS
            //
            // New projects appear on page 1.
            //
            // Edited projects remain on current page.
            // ==========================================

            await fetchProjects(

                isEditing

                    ? currentPage

                    : 1

            );


        } catch (error) {

            console.error(

                "Project submission error:",

                error

            );


            setFormError(

                error.message ||
                "Something went wrong."

            );

        } finally {

            setFormLoading(false);

        }

    };


    // ==================================================
    // DELETE PROJECT
    // ==================================================

    const handleDelete = async (project) => {


        // ==============================================
        // CONFIRMATION
        // ==============================================

        const confirmed =
            window.confirm(

                `Are you sure you want to delete "${project.title}"? This action cannot be undone.`

            );


        if (!confirmed) {

            return;

        }


        setDeleteLoading(

            project._id

        );

        setProjectsError("");

        setMessage("");


        try {

            const response =
                await fetch(

                    `${API_URL}/${project._id}`,

                    {

                        method: "DELETE",
                        headers: getAuthHeaders(),

                    }

                );


            const result =
                await response.json();


            // ==========================================
            // HANDLE API ERROR
            // ==========================================

            if (!response.ok) {

                throw new Error(

                    result.message ||
                    "Unable to delete project."

                );

            }


            // ==========================================
            // SUCCESS MESSAGE
            // ==========================================

            setMessage(

                "Project deleted successfully."

            );


            // ==========================================
            // DETERMINE WHETHER CURRENT PAGE WILL STILL
            // CONTAIN PROJECTS AFTER DELETION.
            //
            // If this was the final project on the page,
            // move to the previous page.
            // ==========================================

            const remainingProjects =
                projects.length - 1;


            if (

                remainingProjects === 0 &&

                currentPage > 1

            ) {

                await fetchProjects(

                    currentPage - 1

                );

            } else {

                await fetchProjects(

                    currentPage

                );

            }


            // ==========================================
            // EXIT EDIT MODE IF NECESSARY
            // ==========================================

            if (

                editingProject?._id ===
                project._id

            ) {

                resetForm();

            }


        } catch (error) {

            console.error(

                "Delete project error:",

                error

            );


            setProjectsError(

                error.message ||
                "Unable to delete project."

            );

        } finally {

            setDeleteLoading(null);

        }

    };


    // ==================================================
    // HANDLE PAGINATION
    // ==================================================

    const handlePageChange = (page) => {

        if (page < 1) {

            return;

        }


        if (
            page >
            pagination.totalPages
        ) {

            return;

        }


        if (
            page === currentPage
        ) {

            return;

        }


        fetchProjects(page);


        window.scrollTo({

            top: 0,

            behavior: "smooth",

        });

    };


    // ==================================================
    // PAGE
    // ==================================================

    return (

        <div className="dashboard-projects-page">


            {/* ==========================================
                PAGE HEADER
            ========================================== */}

            <div className="dashboard-projects-header">

                <div>

                    <h1>

                        {editingProject

                            ? "Edit Project"

                            : "Add Project"

                        }

                    </h1>


                    <p>

                        {editingProject

                            ? "Update project information, status and value."

                            : "Add a completed Concrete Finisher project."

                        }

                    </p>

                </div>


                {/* ======================================
                    CANCEL EDIT
                ====================================== */}

                {editingProject && (

                    <button

                        type="button"

                        onClick={resetForm}

                        className="cancel-edit-btn"

                    >

                        Cancel Edit

                    </button>

                )}

            </div>


            {/* ==========================================
                SUCCESS MESSAGE
            ========================================== */}

            {message && (

                <p className="project-success-message">

                    {message}

                </p>

            )}


            {/* ==========================================
                FORM ERROR
            ========================================== */}

            {formError && (

                <p className="project-error-message">

                    {formError}

                </p>

            )}


            {/* ==========================================
                PROJECT FORM
            ========================================== */}

            <form

                onSubmit={handleSubmit}

                encType="multipart/form-data"

            >


                {/* ====================================
                    BASIC INFORMATION
                ==================================== */}

                <h2>

                    Project Information

                </h2>

                <div className="dp-grid">


                <div className="dp-field">


                    <label htmlFor="project-title">Project Title *</label>


                <input

                    type="text"

                    name="title"

                    id="project-title"

                    placeholder="e.g. Darling Uganda factory floor"

                    value={formData.title}

                    onChange={handleChange}

                    required

                />


                </div>


                <div className="dp-field">


                    <label htmlFor="project-slug">Project Slug *</label>


                <input

                    type="text"

                    name="slug"

                    id="project-slug"

                    placeholder="Filled in from the title, e.g. kaynela-farms"

                    value={formData.slug}

                    onChange={handleChange}

                    required

                />


                </div>


                <div className="dp-field">


                    <label htmlFor="project-category">Category *</label>


                <select

                    name="category"

                    id="project-category"

                    value={formData.category}

                    onChange={handleChange}

                    required

                >

                    <option value="">Choose a category</option>

                    {/* Keep an older value that isn't in the list, so it isn't lost */}
                    {formData.category &&
                        !PROJECT_CATEGORIES.includes(formData.category) && (
                            <option value={formData.category}>
                                {formData.category} (current)
                            </option>
                        )}

                    {PROJECT_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                            {category}
                        </option>
                    ))}

                </select>


                </div>


                <div className="dp-field">


                    <label htmlFor="project-service">Service *</label>


                <select

                    name="service"

                    id="project-service"

                    value={
                        PROJECT_SERVICES.includes(formData.service)
                            ? formData.service
                            : ""
                    }

                    onChange={handleChange}

                    required

                >

                    <option value="">
                        {formData.service && !PROJECT_SERVICES.includes(formData.service)
                            ? `Choose a service (saved as "${formData.service}")`
                            : "Choose a service"}
                    </option>

                    {PROJECT_SERVICES.map((service) => (
                        <option key={service} value={service}>
                            {service}
                        </option>
                    ))}

                </select>

                <small className="dp-field-hint">
                    The website's project filters use this.
                </small>


                </div>


                <div className="dp-field">


                    <label htmlFor="project-client">Client *</label>


                <input

                    type="text"

                    name="client"

                    id="project-client"

                    placeholder="Client or company name"

                    value={formData.client}

                    onChange={handleChange}

                    required

                />


                </div>


                <div className="dp-field">


                    <label htmlFor="project-location">Location *</label>


                <input

                    type="text"

                    name="location"

                    id="project-location"

                    placeholder="e.g. Namanve, Mukono"

                    value={formData.location}

                    onChange={handleChange}

                    required

                />


                </div>


                <div className="dp-field">


                    <label htmlFor="project-industry">Industry *</label>


                <input

                    type="text"

                    name="industry"

                    id="project-industry"

                    placeholder="e.g. Manufacturing"

                    value={formData.industry}

                    onChange={handleChange}

                    required

                />


                </div>


                <div className="dp-field">


                    <label htmlFor="project-surfaceArea">Surface Area</label>


                <input

                    type="text"

                    name="surfaceArea"

                    id="project-surfaceArea"

                    placeholder="e.g. 8,000 m²"

                    value={formData.surfaceArea}

                    onChange={handleChange}

                />


                </div>


                <div className="dp-field">


                    <label htmlFor="project-completionTime">Completion Time</label>


                <input

                    type="text"

                    name="completionTime"

                    id="project-completionTime"

                    placeholder="e.g. 1 month"

                    value={formData.completionTime}

                    onChange={handleChange}

                />


                </div>


                <div className="dp-field">


                    <label htmlFor="project-system">Flooring / Finishing System</label>


                <input

                    type="text"

                    name="system"

                    id="project-system"

                    placeholder="Products or system used"

                    value={formData.system}

                    onChange={handleChange}

                />


                </div>



                </div>

                {/* ====================================
                    PROJECT STATUS + VALUE
                ==================================== */}

                <div className="project-financial-section">


                    <h2>

                        Project Management

                    </h2>


                    <div className="project-management-grid">


                        {/* ==============================
                            PROJECT STATUS
                        ============================== */}

                        <div className="project-field">


                            <label htmlFor="status">

                                Project Status

                            </label>


                            <select

                                id="status"

                                name="status"

                                value={formData.status}

                                onChange={handleChange}

                                required

                            >

                                <option value="Pending">

                                    Pending

                                </option>


                                <option value="Active">

                                    Active

                                </option>


                                <option value="Completed">

                                    Completed

                                </option>

                            </select>


                            <span className="field-help">

                                Pending = approved or paused.
                                Active = currently being worked on.
                                Completed = fully finished.

                            </span>


                        </div>


                        {/* ==============================
                            PROJECT VALUE
                        ============================== */}

                        <div className="project-field">


                            <label htmlFor="projectValue">

                                Project Value

                            </label>


                            <div className="currency-input">


                                <span>

                                    UGX

                                </span>


                                <input

                                    id="projectValue"

                                    type="number"

                                    name="projectValue"

                                    placeholder="0"

                                    min="0"

                                    step="1000"

                                    value={formData.projectValue}

                                    onChange={handleChange}

                                    required

                                />


                            </div>


                            <span className="field-help">

                                Enter the agreed project price.

                            </span>


                        </div>


                    </div>


                </div>


                {/* ====================================
                    DESCRIPTIONS
                ==================================== */}

                <h2>

                    Project Description

                </h2>

                <div className="dp-grid">


                <div className="dp-field dp-field--full">


                    <label htmlFor="project-shortDescription">Short Description</label>


                <textarea

                    name="shortDescription"

                    id="project-shortDescription"

                    placeholder="One or two sentences shown on project cards"

                    value={formData.shortDescription}

                    onChange={handleChange}

                />


                </div>


                <div className="dp-field dp-field--full">


                    <label htmlFor="project-overview">Project Overview</label>


                <textarea

                    name="overview"

                    id="project-overview"

                    placeholder="What was done and why"

                    value={formData.overview}

                    onChange={handleChange}

                />


                </div>


                <div className="dp-field dp-field--full">


                    <label htmlFor="project-challenge">Project Challenge</label>


                <textarea

                    name="challenge"

                    id="project-challenge"

                    placeholder="The problem with the floor before"

                    value={formData.challenge}

                    onChange={handleChange}

                />


                </div>


                <div className="dp-field dp-field--full">


                    <label htmlFor="project-solution">Project Solution</label>


                <textarea

                    name="solution"

                    id="project-solution"

                    placeholder="How the team solved it"

                    value={formData.solution}

                    onChange={handleChange}

                />


                </div>



                </div>

                {/* ====================================
                    HERO IMAGE
                ==================================== */}

                <div className="project-image-section">


                    <h2>

                        Hero Image

                    </h2>


                    <label className="image-upload-box">


                        <input

                            type="file"

                            accept="image/jpeg,image/jpg,image/png,image/webp"

                            onChange={handleHeroImage}

                        />


                        <span className="upload-title">

                            {heroImage

                                ? "Change hero image"

                                : editingProject &&
                                  heroPreview

                                    ? "Choose new hero image"

                                    : "Choose hero image"

                            }

                        </span>


                        <span className="upload-subtitle">

                            JPG, PNG or WEBP

                        </span>


                    </label>


                    {heroPreview && (

                        <div className="hero-image-preview">


                            <img

                                src={heroPreview}

                                alt="Hero preview"

                            />


                            <div className="image-preview-info">


                                <span>

                                    {heroImage?.name ||

                                        (

                                            editingProject

                                                ? "Current hero image"

                                                : ""

                                        )

                                    }

                                </span>


                                {heroImage && (

                                    <button

                                        type="button"

                                        onClick={removeHeroImage}

                                        className="remove-image-btn"

                                    >

                                        Remove

                                    </button>

                                )}


                            </div>


                        </div>

                    )}


                </div>


                {/* ====================================
                    BEFORE IMAGES
                ==================================== */}

                <div className="project-image-section">


                    <h2>

                        Before Images

                    </h2>


                    <label className="image-upload-box">


                        <input

                            type="file"

                            accept="image/jpeg,image/jpg,image/png,image/webp"

                            multiple

                            onChange={handleBeforeImages}

                        />


                        <span className="upload-title">

                            Choose before images

                        </span>


                        <span className="upload-subtitle">

                            Select up to 4 new images

                        </span>


                    </label>


                    {beforePreviews.length > 0 && (

                        <div className="image-preview-grid">


                            {beforePreviews.map(

                                (image, index) => (

                                    <div

                                        className="image-preview-card"

                                        key={`${image.url}-${index}`}

                                    >


                                        <img

                                            src={image.url}

                                            alt={`Before ${index + 1}`}

                                        />


                                        <div className="image-preview-footer">


                                            <span>

                                                {image.file

                                                    ? image.file.name

                                                    : "Existing image"

                                                }

                                            </span>


                                            {image.file && (

                                                <button

                                                    type="button"

                                                    onClick={() =>
                                                        removeBeforeImage(index)
                                                    }

                                                    className="remove-image-btn"

                                                >

                                                    Remove

                                                </button>

                                            )}


                                        </div>


                                    </div>

                                )

                            )}


                        </div>

                    )}


                </div>


                {/* ====================================
                    AFTER IMAGES
                ==================================== */}

                <div className="project-image-section">


                    <h2>

                        After Images

                    </h2>


                    <label className="image-upload-box">


                        <input

                            type="file"

                            accept="image/jpeg,image/jpg,image/png,image/webp"

                            multiple

                            onChange={handleAfterImages}

                        />


                        <span className="upload-title">

                            Choose after images

                        </span>


                        <span className="upload-subtitle">

                            Select up to 4 new images

                        </span>


                    </label>


                    {afterPreviews.length > 0 && (

                        <div className="image-preview-grid">


                            {afterPreviews.map(

                                (image, index) => (

                                    <div

                                        className="image-preview-card"

                                        key={`${image.url}-${index}`}

                                    >


                                        <img

                                            src={image.url}

                                            alt={`After ${index + 1}`}

                                        />


                                        <div className="image-preview-footer">


                                            <span>

                                                {image.file

                                                    ? image.file.name

                                                    : "Existing image"

                                                }

                                            </span>


                                            {image.file && (

                                                <button

                                                    type="button"

                                                    onClick={() =>
                                                        removeAfterImage(index)
                                                    }

                                                    className="remove-image-btn"

                                                >

                                                    Remove

                                                </button>

                                            )}


                                        </div>


                                    </div>

                                )

                            )}


                        </div>

                    )}


                </div>


                {/* ====================================
                    SUBMIT
                ==================================== */}

                <button

                    type="submit"

                    disabled={formLoading}

                >

                    {formLoading

                        ? (

                            editingProject

                                ? "Updating Project..."

                                : "Creating Project..."

                        )

                        : (

                            editingProject

                                ? "Update Project"

                                : "Create Project"

                        )

                    }

                </button>


            </form>


            {/* ==================================================
                PROJECT LIST
            ================================================== */}

            <section className="existing-projects-section">


                <div className="existing-projects-header">

                    <div>

                        <h2>

                            Existing Projects

                        </h2>


                        <p>

                            Manage projects already stored in the system.

                        </p>

                    </div>

                </div>


                {/* ==============================================
                    PROJECT LIST LOADING
                ============================================== */}

                {projectsLoading && (

                    <div className="dashboard-project-list dashboard-skeleton-cards" role="status" aria-label="Loading projects" aria-busy="true">
                        {Array.from({ length: 3 }, (_, index) => (
                            <div className="dashboard-project-card dashboard-skeleton-card" key={index} aria-hidden="true">
                                <span className="dashboard-skeleton dashboard-skeleton-image" />
                                <div className="dashboard-skeleton-content">
                                    <span className="dashboard-skeleton dashboard-skeleton-line" />
                                    <span className="dashboard-skeleton dashboard-skeleton-line dashboard-skeleton-line-short" />
                                    <span className="dashboard-skeleton dashboard-skeleton-block" />
                                </div>
                            </div>
                        ))}
                    </div>

                )}


                {/* ==============================================
                    PROJECT LIST ERROR
                ============================================== */}

                {!projectsLoading &&
                    projectsError && (

                        <div className="projects-error-state">

                            <p>

                                {projectsError}

                            </p>


                            <button

                                type="button"

                                onClick={() =>
                                    fetchProjects(currentPage)
                                }

                            >

                                Try Again

                            </button>

                        </div>

                    )
                }


                {/* ==============================================
                    EMPTY PROJECT LIST
                ============================================== */}

                {!projectsLoading &&
                    !projectsError &&
                    projects.length === 0 && (

                        <div className="projects-empty-state">

                            <p>

                                No projects have been added yet.

                            </p>

                        </div>

                    )
                }


                {/* ==============================================
                    PROJECT CARDS
                ============================================== */}

                {!projectsLoading &&
                    !projectsError &&
                    projects.length > 0 && (

                        <div className="dashboard-project-list">


                            {projects.map((project) => (

                                <article

                                    className="dashboard-project-card"

                                    key={project._id}

                                >


                                    {/* ==========================
                                        PROJECT IMAGE
                                    ========================== */}

                                    <div className="dashboard-project-card-image">


                                        {(project.heroImage ||
                                            project.image) ? (

                                            <img

                                                src={getImageUrl(

                                                    project.heroImage ||
                                                    project.image

                                                )}

                                                alt={project.title}

                                            />

                                        ) : (

                                            <div className="project-no-image">

                                                No Image

                                            </div>

                                        )}


                                    </div>


                                    {/* ==========================
                                        PROJECT CONTENT
                                    ========================== */}

                                    <div className="dashboard-project-card-content">


                                        <div className="dashboard-project-card-header">


                                            <div>

                                                <h3>

                                                    {project.title}

                                                </h3>


                                                <p>

                                                    {project.client}

                                                </p>

                                            </div>


                                            <span

                                                className={`project-status-badge status-${(

                                                    project.status ||
                                                    "Pending"

                                                ).toLowerCase()}`}

                                            >

                                                {project.status ||
                                                    "Pending"
                                                }

                                            </span>


                                        </div>


                                        <div className="dashboard-project-card-details">


                                            <div>

                                                <span>

                                                    Service

                                                </span>


                                                <strong>

                                                    {project.service}

                                                </strong>

                                            </div>


                                            <div>

                                                <span>

                                                    Location

                                                </span>


                                                <strong>

                                                    {project.location}

                                                </strong>

                                            </div>


                                            <div>

                                                <span>

                                                    Value

                                                </span>


                                                <strong>

                                                    UGX{" "}

                                                    {Number(

                                                        project.projectValue || 0

                                                    ).toLocaleString()}

                                                </strong>

                                            </div>


                                        </div>


                                        {/* ==========================
                                            ACTIONS
                                        ========================== */}

                                        <div className="dashboard-project-actions">


                                            <button

                                                type="button"

                                                onClick={() =>
                                                    handleEdit(project)
                                                }

                                                disabled={

                                                    deleteLoading ===
                                                    project._id

                                                }

                                                className="edit-project-btn"

                                            >

                                                Edit

                                            </button>


                                            <button

                                                type="button"

                                                onClick={() =>
                                                    handleDelete(project)
                                                }

                                                disabled={

                                                    deleteLoading ===
                                                    project._id

                                                }

                                                className="delete-project-btn"

                                            >

                                                {deleteLoading ===
                                                project._id

                                                    ? "Deleting..."

                                                    : "Delete"

                                                }

                                            </button>


                                        </div>


                                    </div>


                                </article>

                            ))}


                        </div>

                    )
                }


                {/* ==================================================
                    PAGINATION
                ================================================== */}

                {!projectsLoading &&
                    !projectsError &&
                    projects.length > 0 &&
                    pagination.totalPages > 1 && (

                        <div className="projects-pagination">


                            {/* ======================================
                                PREVIOUS BUTTON
                            ====================================== */}

                            <button

                                type="button"

                                className="pagination-btn"

                                disabled={
                                    !pagination.hasPreviousPage ||
                                    projectsLoading
                                }

                                onClick={() =>
                                    handlePageChange(
                                        currentPage - 1
                                    )
                                }

                            >

                                ← Previous

                            </button>


                            {/* ======================================
                                PAGE NUMBERS
                            ====================================== */}

                            <div className="pagination-pages">


                                {Array.from(

                                    {
                                        length:
                                            pagination.totalPages
                                    },

                                    (_, index) => {

                                        const pageNumber =
                                            index + 1;


                                        return (

                                            <button

                                                type="button"

                                                key={pageNumber}

                                                className={

                                                    `pagination-number ${
                                                        currentPage ===
                                                        pageNumber
                                                            ? "active"
                                                            : ""
                                                    }`

                                                }

                                                disabled={
                                                    projectsLoading
                                                }

                                                onClick={() =>
                                                    handlePageChange(
                                                        pageNumber
                                                    )
                                                }

                                            >

                                                {pageNumber}

                                            </button>

                                        );

                                    }

                                )}


                            </div>


                            {/* ======================================
                                NEXT BUTTON
                            ====================================== */}

                            <button

                                type="button"

                                className="pagination-btn"

                                disabled={
                                    !pagination.hasNextPage ||
                                    projectsLoading
                                }

                                onClick={() =>
                                    handlePageChange(
                                        currentPage + 1
                                    )
                                }

                            >

                                Next →

                            </button>


                        </div>

                    )
                }


            </section>


        </div>

    );

}


export default DashboardProjects;
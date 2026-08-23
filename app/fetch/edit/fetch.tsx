import axios from "axios";

export const editJob = async (data: any) => {
  try {
    const res = await axios.post("/api/edit/edit-job", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};

export const editEdu = async (data: any) => {
  try {
    const res = await axios.post("/api/edit/edit-education", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};
export const editOrganisationDragable = async (data: any) => {
  try {
    const res = await axios.post("/api/edit/edit-dragable/organisation", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};

export const editJobDragable = async (data: any) => {
  try {
    const res = await axios.post("/api/edit/edit-dragable/job", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};

export const editEducationDragable = async (data: any) => {
  try {
    const res = await axios.post("/api/edit/edit-dragable/education", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};

export const editSocialMediaDragable = async (data: any) => {
  try {
    const res = await axios.post("/api/edit/edit-dragable/media-social", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};

export const editPersonalData = async (data: any) => {
  try {
    const res = await axios.post("/api/edit/edit-personal-data", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};

export const editCv = async (data: any) => {
  try {
    const res = await axios.post("/api/edit/edit-cv", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};

export const editCvName = async (data: any) => {
  try {
    const res = await axios.post("/api/edit/edit-cv-name", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};

export const editInsight = async (data: any) => {
  try {
    const res = await axios.post("/api/edit/insight", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};

export const editSubscription = async (data: any) => {
  try {
    const res = await axios.post("/api/edit/edit-subscription", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};

export const editCvId = async (data: any) => {
  try {
    const res = await axios.post("/api/edit/edit-cv-id", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};

export const editAplications = async (data: any) => {
  try {
    const res = await axios.post("/api/edit/edit-aplications", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};
export const updatePreviewImage = async (data: FormData) => {
  try {
    const res = await axios.post("/api/edit/update-preview", data);
    return res;
  } catch (error) {
    console.log(error);
  }
};

export const assignCvToJob = async (cv_id: number, job_id: string | number) => {
  try {
    const res = await axios.post("/api/edit/assign-cv-to-job", { cv_id, job_id });
    return res;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

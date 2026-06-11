import axios from "axios";
import { TemplateConfig } from "@/types/template";

export const getTemplates = async () => {
  try {
    const res = await axios.get("/api/templates");
    return res;
  } catch (error) {
    console.error("Failed to fetch templates", error);
  }
};

export const getTemplateById = async (id: string) => {
  try {
    const res = await axios.get(`/api/templates/${id}`);
    return res;
  } catch (error) {
    console.error("Failed to fetch template", error);
  }
};

export const createTemplate = async (payload: {
  name: string;
  config: TemplateConfig;
  thumbnail?: string;
  category?: string;
  is_premium?: boolean;
  tags?: string[];
}) => {
  try {
    const res = await axios.post("/api/templates", payload);
    return res;
  } catch (error) {
    console.error("Failed to create template", error);
  }
};

export const updateTemplate = async (
  id: string,
  payload: Partial<{
    name: string;
    config: TemplateConfig;
    thumbnail: string;
    category: string;
    is_premium: boolean;
    tags: string[];
    status: "draft" | "published" | "archived";
  }>
) => {
  try {
    const res = await axios.put(`/api/templates/${id}`, payload);
    return res;
  } catch (error) {
    console.error("Failed to update template", error);
  }
};

export const deleteTemplate = async (id: string) => {
  try {
    const res = await axios.delete(`/api/templates/${id}`);
    return res;
  } catch (error) {
    console.error("Failed to delete template", error);
  }
};

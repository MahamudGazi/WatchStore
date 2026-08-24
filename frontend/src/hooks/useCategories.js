import { useEffect, useState } from "react";
import { getCategories } from "../services/categoryService";

export default function useCategories() {

  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const fetchCategories = async () => {

      try {

        const data = await getCategories();

        setCategories(data.results || data);

      } catch (error) {

        console.error(error);

      } finally {

        setLoading(false);

      }

    };

    fetchCategories();

  }, []);

  return {
    categories,
    loading,
  };
}
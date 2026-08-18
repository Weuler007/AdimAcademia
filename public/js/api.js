const api = {
  baseUrl: "/api",

  // Centraliza chamadas REST para manter o restante do frontend mais limpo.
  async request(path, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {})
    };

    const adminPassword = sessionStorage.getItem("gymforce_admin_password");
    if (adminPassword) headers["X-Admin-Password"] = adminPassword;

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers
    });

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      throw new Error(data.message || "Falha na requisicao");
    }

    return data;
  },

  // Atalhos para os metodos usados pelas telas.
  get(path) {
    return this.request(path);
  },

  post(path, body) {
    return this.request(path, {
      method: "POST",
      body: JSON.stringify(body)
    });
  },

  put(path, body) {
    return this.request(path, {
      method: "PUT",
      body: JSON.stringify(body)
    });
  },

  patch(path, body) {
    return this.request(path, {
      method: "PATCH",
      body: JSON.stringify(body)
    });
  },

  delete(path) {
    return this.request(path, {
      method: "DELETE"
    });
  }
};

export const apiEndpoints = {
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    refresh: "/auth/refresh",
    me: "/auth/me",
    updateProfile: "/auth/me",
    changePassword: "/auth/me/password",
    uploadPhoto: "/auth/me/photo",
    // Alur lupa kata sandi: publik (tanpa JWT), dipakai dari /forgot-password dan /reset-password
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
  },
  admin: {
    surveys: "/admin/surveys",
    surveyDetail: (id: string) => `/admin/surveys/${id}`,
    cloneSurvey: (id: string) => `/admin/surveys/${id}/clone`,
    associatedFoods: (id: string) => `/admin/foods/${id}/associated`,
  },
  publicSurvey: {
    /** Hub daftar survey aktif (login wajib) */
    hub: "/surveys",
    recall: (accessToken: string) => `/surveys/${accessToken}/recall`,
  },
  // Public endpoints (tanpa auth, untuk respondent)
  public: {
    // Food Search (FREE SEARCH — parameter: q, type, limit)
    foodSearch: "/public/foods/search",
    foodDetail: (id: string) => `/public/foods/${id}`,
    associatedFoods: (id: string) => `/public/foods/${id}/associated`,
    categories: "/public/categories",
    // Survey submit memakai JWT respondent via POST /survey/submit
    surveySubmit: "/survey/submit",
  },
} as const;

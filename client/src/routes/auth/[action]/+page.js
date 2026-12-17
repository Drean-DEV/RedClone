import { redirect } from "@sveltejs/kit";

export const load = ({ params }) => {
  if (params.action !== "login" && params.action !== "register") {
    redirect(307, "/auth/login");
  }
  return {
    action: params.action,
  };
};

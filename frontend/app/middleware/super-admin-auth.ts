export default defineNuxtRouteMiddleware((to, from) => {
  const token = useCookie('super_admin_token')
  if (!token.value) {
    return navigateTo('/super-admin/login')
  }
})
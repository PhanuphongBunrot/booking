export default defineNuxtRouteMiddleware(() => {
  const token = useCookie('shop_admin_token')
  if (!token.value) {
    return navigateTo('/admin/login')
  }
})
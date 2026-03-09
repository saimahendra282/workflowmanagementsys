import jwtDecode from 'jwt-decode';

class AuthService {
  getToken() {
    return localStorage.getItem('accessToken');
  }

  getUser() {
    const userStr = localStorage.getItem('user');
    if (userStr) return JSON.parse(userStr);
    return null;
  }

  setToken(token) {
    localStorage.setItem('accessToken', token);
  }

  setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
  }

  logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
  }

  isAuthenticated() {
    const token = this.getToken();
    if (!token) return false;

    try {
      const decoded = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      return decoded.exp > currentTime;
    } catch (error) {
      return false;
    }
  }

  getUserRole() {
    const user = this.getUser();
    return user ? user.role : null;
  }

  hasRole(role) {
    const userRole = this.getUserRole();
    return userRole === role;
  }

  hasAnyRole(roles) {
    const userRole = this.getUserRole();
    return roles.includes(userRole);
  }

  isAdmin() {
    return this.hasRole('ADMIN');
  }

  isManager() {
    return this.hasRole('MANAGER');
  }

  isEmployee() {
    return this.hasRole('EMPLOYEE');
  }

  canManageTasks() {
    return this.hasAnyRole(['ADMIN', 'MANAGER']);
  }
}

export default new AuthService();
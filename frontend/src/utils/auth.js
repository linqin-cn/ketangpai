export const getUser = () => {
  return {
    id: localStorage.getItem('id'),
    identify: localStorage.getItem('identify'),
  };
};

export const setUser = (id, identify) => {
  localStorage.setItem('id', id);
  localStorage.setItem('identify', identify);
};

export const clearUser = () => {
  localStorage.removeItem('id');
  localStorage.removeItem('identify');
};

export const isLoggedIn = () => {
  return localStorage.getItem('id') && localStorage.getItem('identify');
};

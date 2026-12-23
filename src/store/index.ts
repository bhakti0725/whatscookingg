import { combineReducers, configureStore } from '@reduxjs/toolkit';
import auth from './auth-slice';
import insights from './insights-slice';
import posts from './posts-slice';

const rootReducer = combineReducers({ auth, posts, insights });

export type RootState = ReturnType<typeof rootReducer>;

// A function, not a shared store: on the server each request must get its own,
// otherwise one user's data could end up in another user's page.
export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];

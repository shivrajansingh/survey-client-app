import axios from 'axios';
import * as _ from 'lodash';

import { baseApiURL, isDemoMode } from './Utils/urls';
import { demoAdapter } from './mock';

const api = axios.create({
  baseURL: baseApiURL,
  timeout: 30000,
});

if (isDemoMode) {
  api.defaults.adapter = demoAdapter as any;
}

api.interceptors.response.use((res) => res, (error) => {
  const errorResponse = _.get(error, 'response.data.message', null);
  if (errorResponse) {
    throw new Error(errorResponse);
  }
  throw new Error(error.message);
});

export { api };

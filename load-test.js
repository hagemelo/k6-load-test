import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';
import papaparse from 'https://jslib.k6.io/papaparse/5.1.1/index.js';
import { SharedArray } from 'k6/data';
import { Counter, Rate, Trend } from 'k6/metrics';

const { group, check, sleep } = require('k6');
const http = require('k6/http');

const csvData = new SharedArray('CSV data', () => {
  const file = open('./data.csv');
  return papaparse.parse(file, { header: true }).data;
});

const trend = new Trend('ResponTime');
const counter = new Counter('Throughput');
const failureRate = new Rate('FailureRate');

const TARGET_HOSTNAME = __ENV.TARGET_HOST ;

const AUTH_HOSTNAME = __ENV.AUTH_HOSTNAME ;

const USER_EMAIL = __ENV.USER_EMAIL ;
const USER_PASSWORD = __ENV.USER_PASSWORD || 'ggg';

let token;


const credential = {
  client_id: 'teste-teste',
  username: USER_EMAIL,
  password: USER_PASSWORD,
  grant_type: 'password',
};

const auth = () => {
  const formBody = [
    `client_id=${encodeURIComponent(credential.client_id)}`,
    `username=${encodeURIComponent(credential.username)}`,
    `password=${encodeURIComponent(credential.password)}`,
    `grant_type=${encodeURIComponent(credential.grant_type)}`,
  ].join('&');

  const response = http.post(
    AUTH_HOSTNAME,
    formBody,
    {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    }
  );
  token = response.json('access_token');
};

const getProfiles = (candidateId, childappid) => {
  const url = `${TARGET_HOSTNAME}/v1/teste/${candidateId}/id/${childappid}`; 
  const params = {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  };

  const response = http.get(url, params);
  failureRate.add(
    !check(response, {
      'check getProfiles status OK': (resp) => {
        if (resp.status !== 200) {
          return false;
        }
        trend.add(resp.timings.duration);
        counter.add(1);
        return true;
      },
    })
  );
  sleep(1);
};

const getCACP = (careerPageId) => {
  const url = `${TARGET_HOSTNAME}/v1/teste/cid/${careerPageId}`; 
  const params = {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  };

  const response = http.get(url, params);
  failureRate.add(
    !check(response, {
      'check getCACP status OK': (resp) => {
        if (resp.status !== 200) {
          return false;
        }
        trend.add(resp.timings.duration);
        counter.add(1);
        return true;
      },
    })
  );
  sleep(1);
};


const getThreads = (candidateId, careerPageId) => {
  const url = `${TARGET_HOSTNAME}/v1/teste/${candidateId}/threads/${careerPageId}/`; 
  const params = {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  };

  const response = http.get(url, params);
  failureRate.add(
    !check(response, {
      'check getThreads status OK': (resp) => {
        if (resp.status !== 200) {
          return false;
        }
        trend.add(resp.timings.duration);
        counter.add(1);
        return true;
      },
    })
  );
  sleep(1);
};

const getStub = (childappid) => {
  const url = `${TARGET_HOSTNAME}/v1/teste/${childappid}/stub`; 
  const params = {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  };

  const response = http.get(url, params);
  failureRate.add(
    !check(response, {
      'check getStub status OK': (resp) => {
        if (resp.status !== 200) {
          return false;
        }
        trend.add(resp.timings.duration);
        counter.add(1);
        return true;
      },
    })
  );
  sleep(1);
};


export default () => {
  if (!token) auth();
  group('App Service Endpoints', () => {
    const randomData = csvData[Math.floor(Math.random() * csvData.length)];
    getProfiles(randomData.candidateId, randomData.childappid);
    getCACP(randomData.careerPageId);
    getThreads(randomData.candidateId, randomData.careerPageId);
    getStub(randomData.childappid);
  });
};

export function handleSummary(data) {
  console.log('End o load test...');
  return {
    stdout: textSummary(data, { indent: '→', enableColors: true }),
  };
}

import { ICustomAttribute } from './types';
import { fakeApiConnector } from '~/connectors';

const ENDPOINT = {
  DETAIL_BY_ENTITY_TYPE: 'api/custom-attribute/detail-by-entity-type',
};

class CustomAttributeApi {
  detailByEntityType(params: { entityType: string }) {
    return fakeApiConnector.post<ICustomAttribute[]>(ENDPOINT.DETAIL_BY_ENTITY_TYPE, params);
  }
}

export const customAttributeApi = new CustomAttributeApi();

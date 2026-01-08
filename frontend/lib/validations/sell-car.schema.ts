import * as yup from 'yup';

export const sellCarSchema = yup.object({
  make: yup.string().required(),
  model: yup.string().required(),
  year: yup.number().required(),
  price: yup.number().required(),
  mileage: yup.number().required(),
  condition: yup.string().required(),
  category: yup.string().required(),
  description: yup.string().required(),
});
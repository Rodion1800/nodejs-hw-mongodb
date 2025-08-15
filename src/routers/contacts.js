import express from 'express';
import {
  getAllContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact,
} from '../controllers/contacts.js';
import { ctrlWrapper } from '../utils/ctrlWrapper.js';
import { validateBody } from '../middlewares/validateBody.js';
import { isValidId } from '../middlewares/isValidId.js';
import { createContactSchema, updateContactSchema, listContactsQuerySchema } from '../validation/contactsSchemas.js';
import { validateQuery } from '../middlewares/validateQuery.js';
import { authenticate } from '../middlewares/authenticate.js';
import  upload from '../middlewares/upload.js';

const router = express.Router();

router.use(authenticate);

router.get(
  '/',
  validateQuery(listContactsQuerySchema),
  ctrlWrapper(getAllContacts)
);
router.get('/:contactId', isValidId, ctrlWrapper(getContactById));
router.post(
  '/',
  upload.single('photo'),
  validateBody(createContactSchema),
  ctrlWrapper(createContact)
);
router.patch(
  '/:contactId',
  isValidId,
  upload.single('photo'),
  validateBody(updateContactSchema),
  ctrlWrapper(updateContact)
);
router.delete('/:contactId', ctrlWrapper(deleteContact));

export default router;

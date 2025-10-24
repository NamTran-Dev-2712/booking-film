import slugify from 'slugify';
import { nanoid } from 'nanoid';

const SUFFIX_LENGTH = 5;

const generateSlug = async (text: string) => {
  const slug = slugify(text, {
    lower: true,
    strict: true,
    locale: 'vi',
    trim: true,
  });

  const slugWithId = `${slug}-${nanoid(SUFFIX_LENGTH)}`;
  return slugWithId;
};

const generateSlugWithoutId = (text: string) => {
  const slug = slugify(text, {
    lower: true,
    strict: true,
    locale: 'vi',
    trim: true,
  });
  return slug;
};

export { generateSlug, generateSlugWithoutId };

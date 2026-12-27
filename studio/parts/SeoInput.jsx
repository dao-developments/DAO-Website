/* The "Google and sharing" box: shows how the page will look, and how long each text is. */
import { Box, Card, Stack, Text } from '@sanity/ui';
import { useFormValue } from 'sanity';

export function SeoInput(props) {
  const d = useFormValue([]) ?? {}, v = props.value ?? {}, ar = /Ar$/.test(props.id) || d.language === 'ar';
  const name = (ar ? d.nameAr : d.nameEn) ?? d.nameEn ?? d.title ?? '', title = v.title || `${name} - ${ar ? 'دار العمران - راسم بدران' : 'Dar Al Omran - Rasem Badran'}`;
  const dir = { project: 'work/', post: 'post/', job: 'careers/' }[d._type], path = dir ? dir + (d.slug?.current ?? '') : (d.path ?? '').replace(/^\//, '');
  const n = (t, max) => <Text size={0} muted>{(t ?? '').length} of about {max} characters{(t ?? '').length > max ? '. Google will cut the end.' : ''}</Text>;
  return (
    <Stack space={4}>
      <Card border radius={2} padding={3} dir={ar ? 'rtl' : 'ltr'}>
        <Stack space={3}>
          <Text size={0} muted>dao-badran.com › {ar ? 'ar' : 'en'}{path ? ' › ' + path.replace('/', ' › ') : ''}</Text>
          <Text size={2} weight="medium">{title}</Text>
          <Text size={1} muted>{v.description || 'No description yet: Google will choose a line from the page.'}</Text>
          <Box dir="ltr"><Stack space={2}>{n(title, 60)}{v.description ? n(v.description, 155) : null}</Stack></Box>
        </Stack>
      </Card>
      {props.renderDefault(props)}
    </Stack>
  );
}

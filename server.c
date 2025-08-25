#include <stdio.h>

int main(int argc, char *argv[])
{

int i = 0;

FILE *fptr;
fptr = fopen("test.txt", "w");

while (i < 5) {
  printf("%d\n", i);
  fprintf(fptr, "%d\n", i);
  i++;
}

fclose(fptr);

return 0;

}
